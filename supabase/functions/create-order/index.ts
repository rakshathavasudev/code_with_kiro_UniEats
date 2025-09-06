import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CreateOrderRequest {
  venue_id: string;
  items: Array<{
    menu_item_id: string;
    quantity: number;
    special_instructions?: string;
    selected_options?: Array<{
      id: string;
      name: string;
      price_cents: number;
    }>;
  }>;
  delivery_address: string;
  delivery_instructions?: string;
  tip_cents?: number;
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

    // Get user profile to ensure they're a student
    const { data: userProfile, error: profileError } = await supabaseClient
      .from('user_profiles')
      .select('id, role')
      .eq('user_id', user.id)
      .single();

    if (profileError || !userProfile || userProfile.role !== 'student') {
      return new Response(
        JSON.stringify({ error: 'Only students can create orders' }),
        {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Parse request body
    const orderRequest: CreateOrderRequest = await req.json();

    // Validate venue exists and is active
    const { data: venue, error: venueError } = await supabaseClient
      .from('venues')
      .select('id, name, is_active')
      .eq('id', orderRequest.venue_id)
      .eq('is_active', true)
      .single();

    if (venueError || !venue) {
      return new Response(
        JSON.stringify({ error: 'Venue not found or inactive' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Validate menu items and calculate totals
    let subtotalCents = 0;
    const validatedItems = [];

    for (const item of orderRequest.items) {
      const { data: menuItem, error: menuError } = await supabaseClient
        .from('menu_items')
        .select('id, name, price_cents, is_available')
        .eq('id', item.menu_item_id)
        .eq('venue_id', orderRequest.venue_id)
        .eq('is_available', true)
        .single();

      if (menuError || !menuItem) {
        return new Response(
          JSON.stringify({ error: `Menu item ${item.menu_item_id} not found or unavailable` }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      // Calculate item total (base price + options)
      let itemPriceCents = menuItem.price_cents;
      if (item.selected_options) {
        itemPriceCents += item.selected_options.reduce((sum, option) => sum + option.price_cents, 0);
      }

      const itemTotal = itemPriceCents * item.quantity;
      subtotalCents += itemTotal;

      validatedItems.push({
        menu_item_id: item.menu_item_id,
        name: menuItem.name,
        quantity: item.quantity,
        price_cents: itemPriceCents,
        special_instructions: item.special_instructions,
        selected_options: item.selected_options || [],
      });
    }

    // Calculate fees and totals
    const deliveryFeeCents = 299; // $2.99 delivery fee
    const taxRate = 0.08; // 8% tax
    const taxCents = Math.round(subtotalCents * taxRate);
    const tipCents = orderRequest.tip_cents || 0;
    const totalCents = subtotalCents + deliveryFeeCents + taxCents + tipCents;

    // Validate minimum order amount
    const minOrderCents = 500; // $5.00 minimum
    if (subtotalCents < minOrderCents) {
      return new Response(
        JSON.stringify({ error: `Minimum order amount is $${minOrderCents / 100}` }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Calculate estimated delivery time (venue prep time + 20 minutes delivery)
    const estimatedDeliveryTime = new Date();
    estimatedDeliveryTime.setMinutes(
      estimatedDeliveryTime.getMinutes() + (venue.average_prep_time_minutes || 15) + 20
    );

    // Create the order
    const { data: order, error: orderError } = await supabaseClient
      .from('orders')
      .insert({
        student_id: userProfile.id,
        venue_id: orderRequest.venue_id,
        items: validatedItems,
        subtotal_cents: subtotalCents,
        delivery_fee_cents: deliveryFeeCents,
        tax_cents: taxCents,
        tip_cents: tipCents,
        total_cents: totalCents,
        delivery_address: orderRequest.delivery_address,
        delivery_instructions: orderRequest.delivery_instructions,
        estimated_delivery_time: estimatedDeliveryTime.toISOString(),
        status: 'created',
        payment_status: 'approved', // Mock payment - automatically approved
      })
      .select()
      .single();

    if (orderError) {
      console.error('Order creation error:', orderError);
      return new Response(
        JSON.stringify({ error: 'Failed to create order' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Create initial status history entry
    await supabaseClient
      .from('order_status_history')
      .insert({
        order_id: order.id,
        status: 'created',
        notes: 'Order placed successfully',
        created_by: userProfile.id,
      });

    // Return success response
    return new Response(
      JSON.stringify({
        order,
        estimated_delivery_time: estimatedDeliveryTime.toISOString(),
        payment_required: false, // Mock payment system
      }),
      {
        status: 201,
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