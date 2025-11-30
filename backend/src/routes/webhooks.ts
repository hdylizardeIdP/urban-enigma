import { Router, raw } from 'express'
import Stripe from 'stripe'
import { config } from '../config/env.js'
import { supabaseAdmin } from '../config/supabase.js'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'

const router = Router()
const stripe = config.stripeSecretKey ? new Stripe(config.stripeSecretKey) : null

// Stripe webhook
router.post(
  '/stripe',
  raw({ type: 'application/json' }),
  asyncHandler(async (req, res) => {
    if (!stripe || !config.stripeWebhookSecret) {
      throw new AppError('Stripe not configured', 500)
    }

    const signature = req.headers['stripe-signature'] as string

    let event: Stripe.Event

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        signature,
        config.stripeWebhookSecret
      )
    } catch (err) {
      console.error('Webhook signature verification failed:', err)
      throw new AppError('Webhook signature verification failed', 400)
    }

    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent

        // Update order status
        const { error } = await supabaseAdmin
          .from('orders')
          .update({
            payment_status: 'paid',
            status: 'processing',
          })
          .eq('stripe_payment_intent_id', paymentIntent.id)

        if (error) {
          console.error('Failed to update order:', error)
        }

        console.log(`Payment succeeded for ${paymentIntent.id}`)
        break
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent

        // Update order status
        const { error } = await supabaseAdmin
          .from('orders')
          .update({
            payment_status: 'failed',
          })
          .eq('stripe_payment_intent_id', paymentIntent.id)

        if (error) {
          console.error('Failed to update order:', error)
        }

        console.log(`Payment failed for ${paymentIntent.id}`)
        break
      }

      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge

        if (charge.payment_intent) {
          const { error } = await supabaseAdmin
            .from('orders')
            .update({
              payment_status: 'refunded',
              status: 'cancelled',
            })
            .eq('stripe_payment_intent_id', charge.payment_intent)

          if (error) {
            console.error('Failed to update order:', error)
          }
        }

        console.log(`Charge refunded: ${charge.id}`)
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    res.json({ received: true })
  })
)

export default router
