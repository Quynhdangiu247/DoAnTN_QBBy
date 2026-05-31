import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../../model/user.model.js";
import { TryCatch } from "../../helpers/tryCatch.js";

// [POST] /auth/login
export const login = TryCatch(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Vui lòng nhập email và mật khẩu",
    });
  }

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(401).json({
      message: "Email hoặc mật khẩu không đúng",
    });
  }

  if (!user.isActive) {
    return res.status(403).json({
      message: "Tài khoản đã bị khóa",
    });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({
      message: "Email hoặc mật khẩu không đúng",
    });
  }

  const accessToken = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  const refreshToken = jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: false,
    sameSite: "strict",
  });

  const userResponse = user.toObject();
  delete userResponse.password;

  return res.json({
    message: "Đăng nhập thành công",
    accessToken,
    user: userResponse,
  });
});

// [POST] /auth/register
export const register = TryCatch(async (req, res) => {
  const { fullName, email, password, phone, gender } = req.body;

  if (!fullName || !email || !password || !phone || !gender) {
    return res.status(400).json({
      message: "Vui lòng nhập đầy đủ thông tin",
    });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(409).json({
      message: "Email đã được sử dụng",
    });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    fullName,
    email,
    password: hashedPassword,
    phone,
    gender,
  });

  const userResponse = user.toObject();
  delete userResponse.password;

  return res.status(201).json({
    message: "Đăng ký thành công",
    user: userResponse,
  });
});

export const logout = TryCatch(async (req, res) => {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: false,
    sameSite: "strict",
  });

  return res.json({
    message: "Đăng xuất thành công",
  });
});

export const refreshToken = TryCatch(async (req, res) => {
  const token = req.cookies.refreshToken;

  if (!token) {
    return res.status(401).json({
      message: "Không có refresh token",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);

    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      return res.status(403).json({
        message: "Tài khoản không tồn tại hoặc đã bị khóa",
      });
    }

    const newAccessToken = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    return res.json({
      accessToken: newAccessToken,
    });
  } catch (error) {
    return res.status(403).json({
      message: "Refresh token không hợp lệ",
    });
  }
});