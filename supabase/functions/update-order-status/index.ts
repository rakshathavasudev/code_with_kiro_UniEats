import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface UpdateOrderStatusRequest {
  order_id: string;
  status: 'picked_up' | 'out_for_delivery' | 'delivered' | 'cancelled';
  location?: {
    latitude: number;
    longitude: number;
  };
  notes?: string;
  cancellation_reason?: string;
}

// Define valid status transitions
const VALID_TRANSITIONS: Record<string, string[]> = {
  'accepted': ['picked_up', 'cancelled'],
  'picked_up': ['out_for_delivery', 'cancelled'],
  'out_for_delivery': ['delivered', 'cancelled'],
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    // Get the authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabaseClient.auth.getUser();

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Get user profile
    const { data: userProfile, error: profileError } = await supabaseClient
      .from('user_profiles')
      .select('id, role, is_active')
      .eq('user_id', user.id)
      .single();

    if (profileError || !userProfile) {
      return new Response(
        JSON.stringify({ error: 'User profile not found' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Parse request body
    const updateRequest: UpdateOrderStatusRequest = await req.json();

    // Get current order
    const { data: order, error: orderError } = await supabaseClient
      .from('orders')
      .select('id, status, delivery_partner_id, student_id, total_cents')
      .eq('id', updateRequest.order_id)
      .single();

    if (orderError || !order) {
      return new Response(
        JSON.stringify({ error: 'Order not found' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Check permissions
    const canUpdate = 
      userProfile.role === 'admin' ||
      (userProfile.role === 'delivery_partner' && order.delivery_partner_id === userProfile.id) ||
      (userProfile.role === 'student' && order.student_id === userProfile.id && updateRequest.status === 'cancelled');

    if (!canUpdate) {
      return new Response(
        JSON.stringify({ error: 'Not authorized to update this order' }),
        {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Validate status transition
    const currentStatus = order.status;
    const newStatus = updateRequest.status;

    if (currentStatus === newStatus) {
      return new Response(
        JSON.stringify({ error: 'Order is already in the requested status' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Check if transition is valid
    const validNextStatuses = VALID_TRANSITIONS[currentStatus] || [];
    if (!validNextStatuses.includes(newStatus)) {
      return new Response(
        JSON.stringify({ 
          error: `Cannot transition from ${currentStatus} to ${newStatus}`,
          valid_transitions: validNextStatuses
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Prepare update data
    const updateData: any = {
      status: newStatus,
    };

    // Add timestamp fields based on status
    const now = new Date().toISOString();
    switch (newStatus) {
      case 'delivered':
        updateData.delivered_at = now;
        updateData.actual_delivery_time = now;
        break;
      case 'cancelled':
        updateData.cancelled_at = now;
        if (updateRequest.cancellation_reason) {
          updateData.cancellation_reason = updateRequest.cancellation_reason;
        }
        break;
    }

    // Update order status
    const { data: updatedOrder, error: updateError } = await supabaseClient
      .from('orders')
      .update(updateData)
      .eq('id', updateRequest.order_id)
      .select()
      .single();

    if (updateError) {
      console.error('Order status update error:', updateError);
      return new Response(
        JSON.stringify({ error: 'Failed to update order status' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Create status history entry
    await supabaseClient
      .from('order_status_history')
      .insert({
        order_id: updatedOrder.id,
        status: newStatus,
        notes: updateRequest.notes || `Order status updated to ${newStatus}`,
        location_latitude: updateRequest.location?.latitude,
        location_longitude: updateRequest.location?.longitude,
        created_by: userProfile.id,
      });

    // Update delivery partner earnings if order is delivered
    if (newStatus === 'delivered' && userProfile.role === 'delivery_partner') {
      const deliveryEarnings = Math.round(order.total_cents * 0.15); // 15% of order total
      
      await supabaseClient
        .from('user_profiles')
        .update({
          earnings_total_cents: supabaseClient.rpc('increment_earnings', {
            partner_id: userProfile.id,
            amount: deliveryEarnings
          })
        })
        .eq('id', userProfile.id);
    }

    // Determine next possible status transitions
    const nextStatusOptions = VALID_TRANSITIONS[newStatus] || [];

    // Return success response
    return new Response(
      JSON.stringify({
        order: updatedOrder,
        next_status_options: nextStatusOptions,
        success: true,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Unexpected error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});