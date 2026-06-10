const razorpay = require("../config/razorpay");
const crypto = require("crypto");
const Order = require("../models/Order");
const Product = require("../models/Product");
const sendEmail = require("../utils/sendEmail");

const createOrder = async (req, res) => {
  try {
    const options = {
      amount: req.body.amount * 100, // Razorpay takes amount in paise
      currency: "INR",
      receipt: crypto.randomBytes(10).toString("hex"),
    };

    const razorpayOrder = await razorpay.orders.create(options);
    res.status(200).json({ success: true, data: razorpayOrder });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;
    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    const isAuthentic = expectedSignature === razorpay_signature;

    if (isAuthentic) {
      const order = await Order.findOne({ paymentId: razorpay_order_id });

      if (order) {
        // Only fulfil + decrement stock on the FIRST successful verification
        // (guards against double-decrement if verify is called more than once).
        if (order.status === "pending") {
          await Promise.all(
            order.items.map((item) =>
              Product.updateOne(
                { _id: item.productId, stock: { $gte: item.quantity } },
                { $inc: { stock: -item.quantity } },
              ),
            ),
          );
          order.status = "processing";
          await order.save();
        }

        await order.populate([
          { path: "user", select: "name email" },
          { path: "items.productId", select: "name" },
        ]);
      }

      // ✅ Respond immediately — do NOT wait for email sending
      res
        .status(200)
        .json({ success: true, message: "Payment verified successfully" });

      // Send confirmation email in the background (fire-and-forget)
      // Any SMTP delay will not affect the user's experience
      if (order && order.user && order.user.email) {
        const message = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Order Confirmation</title>
          </head>
          <body style="font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f4f4f9;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f4f4f9;">
              <tr>
                <td align="center" style="padding: 40px 0;">
                  <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    
                    <!-- Header -->
                    <tr>
                      <td style="padding: 40px; text-align: center;">
                        <h1 style="margin: 0; color: #004e64; font-size: 28px;">ShopAvenue</h1>
                        <p style="margin-top: 10px; color: #555; font-size: 16px;">Order Confirmation</p>
                      </td>
                    </tr>

                    <!-- Content -->
                    <tr>
                      <td style="padding: 0 40px 20px 40px;">
                        <p style="font-size: 18px; color: #333; margin-bottom: 10px;">Hello ${order.user.name},</p>
                        
                        <p style="font-size: 16px; color: #666; line-height: 1.6;">
                          Thank you for your order! Your payment was successful and your order is now being processed.
                        </p>

                        <!-- Order Details -->
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin: 30px 0; border: 1px solid #eee; border-radius: 8px;">
                          <tr>
                            <td style="padding: 20px;">
                              <h2 style="margin: 0 0 15px 0; color: #004e64; font-size: 20px;">Order Summary</h2>
                              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse: collapse;">
                                <thead>
                                  <tr>
                                    <th align="left" style="padding: 10px; border-bottom: 1px solid #eee; color: #555;">Item</th>
                                    <th align="center" style="padding: 10px; border-bottom: 1px solid #eee; color: #555;">Qty</th>
                                    <th align="right" style="padding: 10px; border-bottom: 1px solid #eee; color: #555;">Price</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  ${order.items
                                    .map(
                                      (item) => `
                                    <tr>
                                      <td style="padding: 10px; border-bottom: 1px solid #eee; color: #333;">${item.productId ? item.productId.name : "Product"}</td>
                                      <td align="center" style="padding: 10px; border-bottom: 1px solid #eee; color: #333;">${item.quantity}</td>
                                      <td align="right" style="padding: 10px; border-bottom: 1px solid #eee; color: #303030;">&#8377;${item.price}</td>
                                    </tr>`,
                                    )
                                    .join("")}
                                  <tr>
                                    <td colspan="2" align="right" style="padding: 15px 10px 5px; font-weight: bold; color: #004e64;">Total Amount:</td>
                                    <td align="right" style="padding: 15px 10px 5px; font-weight: bold; color: #004e64;">&#8377;${order.totalAmount}</td>
                                  </tr>
                                </tbody>
                              </table>
                            </td>
                          </tr>
                        </table>

                        <!-- Delivery Address -->
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin: 30px 0;">
                          <tr>
                            <td style="padding: 20px; background-color: #e8f5e9; border-radius: 8px; border: 1px solid #4caf50;">
                              <h2 style="margin: 0 0 15px 0; color: #2e7d32; font-size: 20px;">Delivery Address</h2>
                              <p style="margin: 5px 0; color: #333; font-size: 16px;">
                                ${order.address.recipentName}<br>
                                ${order.address.street}, ${order.address.city}<br>
                                ${order.address.state} - ${order.address.pinCode}<br>
                                ${order.address.country}<br>
                                Phone: ${order.address.recipentPhone}
                              </p>
                            </td>
                          </tr>
                        </table>

                        <p style="font-size: 16px; color: #666; margin-top: 20px;">
                          Your order is currently in <strong>processing</strong> status. We'll notify you once it ships.
                        </p>

                        <p style="font-size: 16px; color: #666; margin-top: 20px;">
                          Thank you,<br>
                          <strong>ShopAvenue Team</strong>
                        </p>
                      </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                      <td style="padding: 30px 40px; text-align: center; border-top: 1px solid #eee;">
                        <p style="font-size: 12px; color: #999; margin: 0;">
                          &copy; ${new Date().getFullYear()} ShopAvenue. All rights reserved.
                        </p>
                      </td>
                    </tr>

                  </table>
                </td>
              </tr>
            </table>
          </body>
          </html>
        `;

        // Fire-and-forget: SMTP delay won't block the response
        sendEmail(
          order.user.email,
          "Your Order Confirmation - ShopAvenue",
          message,
        ).catch((mailErr) =>
          console.error("Order confirmation email failed:", mailErr.message),
        );
      }
    } else {
      res
        .status(400)
        .json({ success: false, message: "Invalid payment signature" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = { createOrder, verifyPayment };
