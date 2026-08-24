import User from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Resume from "../models/Resume.js";

const generateToken = (userId) => {
    const token = jwt.sign(
        { userId: userId },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );

    return token;
};

// POST: /api/users/register
export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required",
            });
        }

        const user = await User.findOne({ email });

        if (user) {
            return res.status(400).json({
                message: "User already exists",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email,
            password: hashedPassword,
        });

        await newUser.save();

        const token = generateToken(newUser._id);

        newUser.password = undefined;

        return res.status(201).json({
            message: "User registered successfully",
            token,
            user: newUser,
        });
    } catch (error) {
        return res.status(400).json({
            message: error.message,
        });
    }
};

// POST: /api/users/login
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required",
            });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "Invalid credentials",
            });
        }

        const isMatch = await user.comparePassword(password);

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid credentials",
            });
        }

        const token = generateToken(user._id);

        user.password = undefined;

        return res.status(200).json({
            message: "Login successful",
            token,
            user,
        });
    } catch (error) {
        return res.status(400).json({
            message: error.message,
        });
    }
};


//controller for getting user by id 
// GET : /api/users/data
export const getUserById = async (req, res) => {
    try {
        const userId = req.userId;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        user.password = undefined; // Exclude password from the response
        return res.status(200).json({ user });

    } catch (error) {
        return res.status(400).json({ message: error.message });
    }

}


//controller for getting user RESUMES
// GET : /api/users/resumes
export const getUserResumes = async (req, res) => {
    try {
        const userId = req.userId;

        const resumes = await Resume.find({ userId: userId });

        return res.status(200).json({ resumes });
    } catch (error) {
        return res.status(400).json({
            message: error.message,
        });
    }
};