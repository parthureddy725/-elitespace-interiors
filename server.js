require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '.')));

// ==========================================
// MONGODB DATABASE CONNECTION & SCHEMAS
// ==========================================
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/elitespace';

mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log(`[MONGODB] Connected successfully to database at: ${MONGODB_URI}`);
        seedDefaultUsers();
    })
    .catch((err) => {
        console.error('[MONGODB] Connection error:', err.message);
    });

// 1. User Schema
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true },
    role: { type: String, enum: ['admin', 'customer'], default: 'customer' },
    created_at: { type: Date, default: Date.now }
});
const User = mongoose.model('User', userSchema);

// 2. Consultation Schema
const consultationSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    package: { type: String, required: true },
    message: { type: String, required: true },
    created_at: { type: Date, default: Date.now }
});
const Consultation = mongoose.model('Consultation', consultationSchema);

// 3. Subscriber Schema
const subscriberSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    created_at: { type: Date, default: Date.now }
});
const Subscriber = mongoose.model('Subscriber', subscriberSchema);

// Seed Initial Users
async function seedDefaultUsers() {
    const defaultUsers = [
        { name: 'Elite Admin', email: 'admin@elitespace.com', pass: 'admin123', role: 'admin' },
        { name: 'Valued Customer', email: 'customer@elitespace.com', pass: 'client123', role: 'customer' }
    ];

    for (const user of defaultUsers) {
        try {
            const existing = await User.findOne({ email: user.email });
            if (!existing) {
                const hash = bcrypt.hashSync(user.pass, 10);
                await User.create({ name: user.name, email: user.email, password_hash: hash, role: user.role });
                console.log(`[SEED] Created ${user.role} user in MongoDB: ${user.email}`);
            }
        } catch (err) {
            console.error('[SEED] Error seeding user:', err.message);
        }
    }
}

// ==========================================
// NODEMAILER EMAIL TRANSPORTER CONFIGURATION
// ==========================================
let mailTransporter = null;

async function initEmailTransporter() {
    const isPlaceholder = !process.env.SMTP_USER || process.env.SMTP_USER.includes('your-email@gmail.com');
    
    if (process.env.SMTP_HOST && !isPlaceholder) {
        mailTransporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });
        console.log(`[EMAIL] Live SMTP Transporter initialized for ${process.env.SMTP_USER}`);
    } else {
        try {
            const testAccount = await nodemailer.createTestAccount();
            mailTransporter = nodemailer.createTransport({
                host: 'smtp.ethereal.email',
                port: 587,
                secure: false,
                auth: {
                    user: testAccount.user,
                    pass: testAccount.pass
                }
            });
            console.log('[EMAIL] Development Ethereal test account created successfully.');
        } catch (err) {
            console.error('[EMAIL] Failed to create test account:', err.message);
        }
    }
}

initEmailTransporter();

async function sendConsultationEmails(details) {
    if (!mailTransporter) return;

    const { name, email, phone, package: pkg, message } = details;

    const clientMailOptions = {
        from: '"EliteSpace Interiors" <no-reply@elitespace.com>',
        to: email,
        subject: '✨ Luxury Consultation Request Received - EliteSpace Interiors',
        html: `
            <div style="font-family: Arial, sans-serif; background-color: #121212; color: #ffffff; padding: 30px; border-radius: 10px;">
                <h1 style="color: #d4af37; border-bottom: 2px solid #d4af37; padding-bottom: 10px;">EliteSpace Interiors</h1>
                <p>Dear <strong>${name}</strong>,</p>
                <p>Thank you for reaching out to EliteSpace Interiors. We have successfully received your request for a complimentary structural consultation.</p>
                <div style="background-color: #1a1a1a; padding: 20px; border-left: 4px solid #d4af37; margin: 20px 0; border-radius: 5px;">
                    <h3 style="margin-top: 0; color: #d4af37;">Your Booking Summary:</h3>
                    <p><strong>Package Interest:</strong> ${pkg.toUpperCase()}</p>
                    <p><strong>Phone Number:</strong> ${phone}</p>
                    <p><strong>Message Note:</strong> ${message}</p>
                </div>
                <p>Our chief design architect will review your architectural vision and contact you within 24 hours to schedule your session.</p>
                <br>
                <p style="color: #888; font-size: 0.85em;">Best regards,<br><strong>EliteSpace Design Team</strong><br>Jubilee Hills, Hyderabad, India</p>
            </div>
        `
    };

    const studioMailOptions = {
        from: '"EliteSpace System" <system@elitespace.com>',
        to: 'design@elitespace.com',
        subject: `🚨 NEW LEAD: ${name} (${pkg.toUpperCase()})`,
        html: `
            <div style="font-family: Arial, sans-serif; color: #333; padding: 20px;">
                <h2>New Consultation Booking Lead</h2>
                <p><strong>Client Name:</strong> ${name}</p>
                <p><strong>Client Email:</strong> ${email}</p>
                <p><strong>Phone Number:</strong> ${phone}</p>
                <p><strong>Selected Package:</strong> ${pkg}</p>
                <p><strong>Space Details:</strong> ${message}</p>
            </div>
        `
    };

    try {
        const infoClient = await mailTransporter.sendMail(clientMailOptions);
        console.log(`[EMAIL] Confirmation sent to client ${email}. Message ID: ${infoClient.messageId}`);
        await mailTransporter.sendMail(studioMailOptions);
    } catch (error) {
        console.error('[EMAIL] Error dispatching emails:', error.message);
    }
}

// ==========================================
// AUTHENTICATION API ROUTES
// ==========================================

// Login Route
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    try {
        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid email address or password.' });
        }

        const isMatch = bcrypt.compareSync(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid email address or password.' });
        }

        res.json({
            success: true,
            message: `Welcome back, ${user.name}!`,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Database error during authentication.' });
    }
});

// Customer Registration Route
app.post('/api/auth/register', async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    if (password.length < 6) {
        return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const cleanEmail = email.toLowerCase().trim();

    try {
        const existing = await User.findOne({ email: cleanEmail });
        if (existing) {
            return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
        }

        const hash = bcrypt.hashSync(password, 10);
        const newUser = await User.create({
            name,
            email: cleanEmail,
            password_hash: hash,
            role: 'customer'
        });

        res.status(201).json({
            success: true,
            message: 'Account created successfully!',
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Registration failed. Please try again.' });
    }
});

// ==========================================
// CONSULTATIONS & SUBSCRIBERS ROUTES
// ==========================================

// Submit Consultation Booking
app.post('/api/consultations', async (req, res) => {
    const { name, email, phone, package: pkg, message } = req.body;

    if (!name || !email || !phone || !pkg || !message) {
        return res.status(400).json({ success: false, message: 'All form fields are required.' });
    }

    try {
        const newConsultation = await Consultation.create({
            name, email, phone, package: pkg, message
        });

        sendConsultationEmails({ name, email, phone, package: pkg, message });

        res.status(201).json({
            success: true,
            message: `Thank you, ${name}! Your consultation request has been saved securely to MongoDB.`,
            id: newConsultation._id
        });
    } catch (err) {
        console.error('Error saving consultation:', err.message);
        res.status(500).json({ success: false, message: 'Failed to record request in MongoDB.' });
    }
});

// Newsletter Subscription
app.post('/api/subscribe', async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ success: false, message: 'Email address is required.' });
    }

    try {
        const cleanEmail = email.toLowerCase().trim();
        const existing = await Subscriber.findOne({ email: cleanEmail });
        if (existing) {
            return res.status(409).json({ success: false, message: 'This email is already subscribed!' });
        }

        const newSub = await Subscriber.create({ email: cleanEmail });
        res.status(201).json({
            success: true,
            message: 'Successfully subscribed to EliteSpace interior design catalog!',
            id: newSub._id
        });
    } catch (err) {
        console.error('Error saving subscriber:', err.message);
        res.status(500).json({ success: false, message: 'Database saving error.' });
    }
});

// Get All Consultations (Admin Endpoint)
app.get('/api/consultations', async (req, res) => {
    try {
        const rows = await Consultation.find().sort({ created_at: -1 });
        const formatted = rows.map(r => ({
            id: r._id,
            name: r.name,
            email: r.email,
            phone: r.phone,
            package: r.package,
            message: r.message,
            created_at: r.created_at
        }));
        res.json({ success: true, count: formatted.length, data: formatted });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Get All Subscribers (Admin Endpoint)
app.get('/api/subscribers', async (req, res) => {
    try {
        const rows = await Subscriber.find().sort({ created_at: -1 });
        const formatted = rows.map(r => ({
            id: r._id,
            email: r.email,
            created_at: r.created_at
        }));
        res.json({ success: true, count: formatted.length, data: formatted });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`EliteSpace Server with MongoDB is live on http://localhost:${PORT}`);
});
