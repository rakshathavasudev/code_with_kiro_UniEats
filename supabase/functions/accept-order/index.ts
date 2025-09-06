import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AcceptOrderRequest {
  order_id: string;
  estimated_pickup_time?: string;
}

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

    // Get user profile to ensure they're a delivery partner
    const { data: userProfile, error: profileError } = await supabaseClient
      .from('user_profiles')
      .select('id, role, is_active')
      .eq('user_id', user.id)
      .single();

    if (profileError || !userProfile || userProfile.role !== 'delivery_partner' || !userProfile.is_active) {
      return new Response(
        JSON.stringify({ error: 'Only active delivery partners can accept orders' }),
        {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Parse request body
    const acceptRequest: AcceptOrderRequest = await req.json();

    // Check if order exists and is available for acceptance
    const { data: order, error: orderError } = await supabaseClient
      .from('orders')
      .select('id, status, delivery_partner_id, venue_id, estimated_delivery_time')
      .eq('id', acceptRequest.order_id)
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

    // Validate order can be accepted
    if (order.status !== 'created') {
      return new Response(
        JSON.stringify({ error: 'Order is not available for acceptance' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (order.delivery_partner_id) {
      return new Response(
        JSON.stringify({ error: 'Order has already been accepted by another delivery partner' }),
        {
          status: 409,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Check if delivery partner has any active orders
    const { data: activeOrders, error: activeOrdersError } = await supabaseClient
      .from('orders')
      .select('id')
      .eq('delivery_partner_id', userProfile.id)
      .in('status', ['accepted', 'picked_up', 'out_for_delivery'])
      .limit(1);

    if (activeOrdersError) {
      return new Response(
        JSON.stringify({ error: 'Failed to check active orders' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Limit delivery partners to one active order at a time
    if (activeOrders && activeOrders.length > 0) {
      return new Response(
        JSON.stringify({ error: 'You already have an active order. Please complete it before accepting another.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Calculate pickup time (default to 10 minutes from now if not provided)
    const pickupTime = acceptRequest.estimated_pickup_time 
      ? new Date(acceptRequest.estimated_pickup_time)
      : new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

    // Update order with delivery partner assignment
    const { data: updatedOrder, error: updateError } = await supabaseClient
      .from('orders')
      .update({
        delivery_partner_id: userProfile.id,
        status: 'accepted',
        pickup_time: pickupTime.toISOString(),
      })
      .eq('id', acceptRequest.order_id)
      .eq('status', 'created') // Ensure order is still available
      .is('delivery_partner_id', null) // Ensure no other partner has claimed it
      .select()
      .single();

    if (updateError) {
      // Check if it's a conflict (order was taken by someone else)
      if (updateError.code === 'PGRST116') {
        return new Response(
          JSON.stringify({ error: 'Order was just accepted by another delivery partner' }),
          {
            status: 409,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      console.error('Order update error:', updateError);
      return new Response(
        JSON.stringify({ error: 'Failed to accept order' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (!updatedOrder) {
      return new Response(
        JSON.stringify({ error: 'Order was just accepted by another delivery partner' }),
        {
          status: 409,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Create status history entry
    await supabaseClient
      .from('order_status_history')
      .insert({
        order_id: updatedOrder.id,
        status: 'accepted',
        notes: `Order accepted by delivery partner. Estimated pickup: ${pickupTime.toLocaleTimeString()}`,
        created_by: userProfile.id,
      });

    // Get venue information for delivery route
    const { data: venue } = await supabaseClient
      .from('venues')
      .select('name, address, latitude, longitude')
      .eq('id', updatedOrder.venue_id)
      .single();

    // Return success response with delivery route information
    return new Response(
      JSON.stringify({
        order: updatedOrder,
        delivery_route: {
          pickup_location: {
            name: venue?.name || 'Restaurant',
            address: venue?.address || '',
            latitude: venue?.latitude,
            longitude: venue?.longitude,
          },
          delivery_location: {
            address: updatedOrder.delivery_address,
          },
        },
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