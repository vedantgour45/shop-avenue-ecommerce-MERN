const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const sendEmail = require("../utils/sendEmail");
const crypto = require("crypto");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

// Register a user
const registerUser = async (req, res) => {
  const { name, email, password } = req.body || {};
  try {
    // check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists" });
    }

    // hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // create new user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    if (user) {
      const otp = crypto.randomInt(100000, 999999).toString();
      const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      user.otp = otp;
      user.otpExpiresAt = otpExpiresAt;
      await user.save();

      const message = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Your One-Time Password</title>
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
                        <p style="margin-top: 10px; color: #555; font-size: 16px;">Secure Login Verification</p>
                      </td>
                    </tr>

                    <!-- Content -->
                    <tr>
                      <td style="padding: 0 40px 20px 40px;">
                        <p style="font-size: 18px; color: #333; margin-bottom: 10px;">Hello ${name},</p>
                        
                        <p style="font-size: 16px; color: #666; line-height: 1.6;">
                          Thank you for registering with ShopAvenue! Please use the One-Time Password (OTP) below to verify your email address and complete your registration.
                        </p>

                        <!-- OTP Box -->
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin: 30px 0;">
                          <tr>
                            <td style="text-align: center;">
                              <div style="display: inline-block; padding: 20px 40px; background-color: #e8f5e9; border-radius: 8px; border: 1px solid #4caf50;">
                                <span style="font-size: 36px; font-weight: bold; color: #2e7d32; letter-spacing: 4px;">${otp}</span>
                              </div>
                            </td>
                          </tr>
                        </table>

                        <!-- Expiry Info -->
                        <p style="font-size: 16px; color: #666;">
                          This OTP is valid for the next <strong>10 minutes</strong>.
                        </p>

                        <!-- Security Note -->
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top: 20px; background-color: #fff9c4; border-radius: 6px; padding: 15px;">
                          <tr>
                            <td>
                              <p style="margin: 0; font-size: 14px; color: #666;">
                                <strong>Security Tip:</strong> Never share your OTP with anyone.
                              </p>
                            </td>
                          </tr>
                        </table>

                        <!-- Support -->
                        <p style="font-size: 16px; color: #666; margin-top: 20px;">
                          If you did not initiate this registration, please ignore this email.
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

      await sendEmail(email, "Welcome to ShopAvenue", message);

      res.status(201).json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      return res.status(400).json({ message: "Failed to register user" });
    }
  } catch (error) {
    return res.status(500).json({ message: "Internal server error" });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body || {};
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "User Not Found" });
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (user && isPasswordValid) {
      res.status(200).json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      return res.status(401).json({
        success: false,
        message: "Invalid Credentials",
      });
    }
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

const verifyOtp = async (req, res) => {
  const { email, otp } = req.body || {};
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    if (user.otp !== otp) {
      return res.status(401).json({ success: false, message: "Invalid OTP" });
    }
    if (user.otpExpiresAt && user.otpExpiresAt < new Date()) {
      return res.status(401).json({ success: false, message: "OTP has expired" });
    }
    user.verified = true;
    user.otp = undefined; // clear OTP after use
    await user.save();
    res.status(200).json({
      success: true,
      message: "User verified successfully",
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

const logoutUser = async (req, res) => {
  try {
    res
      .status(200)
      .json({ success: true, message: "User logged out successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

const getUsers = async (req, res) => {
  try {
    // Query params
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const searchQuery = req.query.search || "";
    const allowedSortFields = ["name", "email", "createdAt"];
    const sortBy = allowedSortFields.includes(req.query.sortBy)
      ? req.query.sortBy
      : "createdAt";

    const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;

    // Pagination
    const skip = (page - 1) * limit;

    const searchFilter = {};

    // Search filter
    if (searchQuery) {
      searchFilter.$or = [
        {
          name: {
            $regex: searchQuery,
            $options: "i",
          },
        },
        {
          email: {
            $regex: searchQuery,
            $options: "i",
          },
        },
      ];
    }

    // Total records
    const totalRecords = await User.countDocuments(searchFilter);

    // Fetch users
    const users = await User.find(searchFilter)
      .select("-password")
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limit);

    // Pagination calculations
    const totalPages = Math.ceil(totalRecords / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        totalRecords,
        currentPage: page,
        totalPages,
        limit,
        hasNext,
        hasPrev,
      },
      sorting: {
        sortBy,
        sortOrder: sortOrder === 1 ? "asc" : "desc",
      },
      filters: {
        search: searchQuery,
      },
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = { registerUser, loginUser, logoutUser, getUsers, verifyOtp };
