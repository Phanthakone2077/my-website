const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ข้อมูลเมนู
const menuItems = [
    { id: 1, name: "Matcha Latte", price: "$4.99", category: "green-tea", description: "Authentic matcha green tea from Kyoto mixed with fresh milk and creamy aroma.", image: "image/Matcha Latte.png" },
    { id: 2, name: "Hot Sencha Green Tea", price: "$5.99", category: "green-tea", description: "Premium Sencha naturally sweet and fragrant.", image: "image/Hot Sencha Green Tea.png" },
    { id: 3, name: "Iced Green Tea", price: "$4.99", category: "green-tea", description: "Refreshing iced green tea smoothie, perfect for a hot day.", image: "image/Iced green tea.jpg" },
    { id: 4, name: "Espresso", price: "$3.99", category: "coffee", description: "Classic espresso shot with a touch of cream.", image: "image/Espresso.jpg" },
    { id: 5, name: "Latte", price: "$4.99", category: "coffee", description: "Rich and creamy latte with a hint of milk foam.", image: "image/Latte.jpg" },
    { id: 6, name: "Matcha Cheesecake", price: "฿150", category: "dessert", description: "Soft and creamy cheesecake with a rich matcha aroma.", image: "image/Matcha Cheesecake.jpg" },
    { id: 7, name: "Matcha Cookies", price: "฿45", category: "dessert", description: "Crunchy matcha cookies with a naturally sweet and aromatic green tea taste.", image: "image/Matcha Cookies.jpg" },
    { id: 8, name: "Green Tea Ice Cram", price: "$3.99", category: "dessert", description: "Smooth and creamy green tec ice cream with a rich matcha flavor.", image: "image/OIP.jpg" },
    { id: 9, name: "strawberry cake", price: "$3.99", category: "dessert", description: "Soft and creamy cheesecake with a rich matcha aroma.", image: "https://tse1.mm.bing.net/th/id/OIP.2dfyQvCzZsvqXCY9MX_MUQHaEK?pid=Api&h=220&P=0" }
];

// ข้อมูลข้อความจากลูกค้า
let contactMessages = [];

app.get("/", (req, res) => {
    res.send("Welcome to Green Leaf Cafe API 🌿");
});

// ดึงเมนู
app.get("/api/menu", (req, res) => {
    const category = req.query.category;
    if (category && category !== 'all') {
        return res.json(menuItems.filter(item => item.category === category));
    }
    res.json(menuItems);
});

// ดึงเมนูตาม ID
app.get("/api/menu/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const item = menuItems.find(item => item.id === id);
    if (item) return res.json(item);
    res.status(404).json({ error: "Menu item not found" });
});

// รับข้อความจากลูกค้า และส่งอีเมล
app.post("/api/contact", (req, res) => {
    const { name, email, message } = req.body;

    // ตรวจสอบค่าก่อน
    if (!name || !email || !message) {
        return res.status(400).json({
            success: false,
            message: "Please provide name, email, and message"
        });
    }

    // เก็บข้อความ
    const newMessage = {
        id: contactMessages.length + 1,
        name,
        email,
        message,
        timestamp: new Date().toISOString()
    };
    contactMessages.push(newMessage);
    console.log("New message received:", newMessage);

    // ส่งอีเมล
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: "oop549071@gmail.com", // ใส่อีเมลของคุณ
            pass: "snis kzon gdhw rpes" // ใช้ App Password ของ Gmail
        }
    });

    const mailOptions = {
        from: email,
        to: "oop54071@gmail.com", // ใส่อีเมลเจ้าของร้าน
        subject: `New message from ${name}`,
        text: message
    };

    transporter.sendMail(mailOptions, (error, info) => {
        if (error) console.log("Email error:", error);
        else console.log("Email sent:", info.response);
    });

    res.json({
        success: true,
        message: "Message received successfully!",
        data: newMessage
    });
});

// ดูข้อความทั้งหมด
app.get("/api/messages", (req, res) => {
    res.json({
        success: true,
        messages: contactMessages,
        total: contactMessages.length
    });
});

// ค้นหาเมนู
app.get("/api/search", (req, res) => {
    const query = req.query.q;
    if (!query) return res.json(menuItems);

    const results = menuItems.filter(item =>
        item.name.toLowerCase().includes(query.toLowerCase()) ||
        item.description.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase())
    );
    res.json(results);
});

// สถิติเมนูและข้อความ
app.get("/api/stats", (req, res) => {
    res.json({
        totalMenuItems: menuItems.length,
        totalMessages: contactMessages.length,
        categories: {
            "green-tea": menuItems.filter(item => item.category === "green-tea").length,
            "coffee": menuItems.filter(item => item.category === "coffee").length,
            "dessert": menuItems.filter(item => item.category === "dessert").length
        }
    });
});

// Error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: "Something went wrong!" });
});

// 404
app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found" });
});

// เริ่ม server
app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log("📚 API Documentation:");
    console.log("   GET  /api/menu - Get all menu items");
    console.log("   GET  /api/menu?category=green-tea - Get items by category");
    console.log("   GET  /api/menu/:id - Get specific menu item");
    console.log("   POST /api/contact - Send contact message");
    console.log("   GET  /api/messages - View all messages");
    console.log("   GET  /api/search?q=matcha - Search menu items");
    console.log("   GET  /api/stats - View statistics");
});
