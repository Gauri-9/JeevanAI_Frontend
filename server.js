// app.js
const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');  // ✅ Gemini import

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

// ✅ Initialize Gemini client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Middleware
app.use(express.json());
app.use(express.static('static'));

// ====================== Sample government schemes data ======================
const GOVT_SCHEMES = [
    {
        "id": 1,
        "name": "PM-KISAN Scheme",
        "category": "Subsidies",
        "description": "Direct income support of Rs. 6000 per year to small and marginal farmers",
        "eligibility": "Small and marginal farmers with cultivable land up to 2 hectares",
        "apply_link": "#"
    },
    {
        "id": 2,
        "name": "Crop Insurance Scheme (PMFBY)",
        "category": "Insurance",
        "description": "Provides insurance coverage and financial support to farmers in case of crop failure",
        "eligibility": "All farmers growing notified crops in notified areas",
        "apply_link": "#"
    },
    {
        "id": 3,
        "name": "Kisan Credit Card",
        "category": "Loan Relief",
        "description": "Provides adequate and timely credit support for farming activities at concessional rates",
        "eligibility": "All farmers including tenant farmers, oral lessees and sharecroppers",
        "apply_link": "#"
    },
    {
        "id": 4,
        "name": "Mental Health Support Helpline",
        "category": "Mental Health",
        "description": "24/7 helpline providing counseling and mental health support for farmers",
        "eligibility": "All farmers and their family members",
        "apply_link": "tel:1800-XXX-XXXX"
    },
    {
        "id": 5,
        "name": "Debt Relief Scheme",
        "category": "Loan Relief",
        "description": "One-time settlement scheme for distressed farmers with crop loans",
        "eligibility": "Farmers with overdue crop loans up to Rs. 2 lakhs",
        "apply_link": "#"
    },
    {
        "id": 6,
        "name": "Soil Health Card Scheme",
        "category": "Subsidies",
        "description": "Provides soil health cards to farmers with recommendations on nutrients and fertilizers",
        "eligibility": "All farmers holding agricultural land",
        "apply_link": "#"
    }
];

// ====================== Serve main page ======================
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'templates', 'index.html'));
});

// ====================== API endpoint for risk prediction ======================
app.post('/api/predict', (req, res) => {
    try {
        const {
            debt_level = 0,
            crop_loss_percent = 0,
            rainfall_deviation = 0,
            income_instability = 0,
            mental_health_score = 5
        } = req.body;

        // Heuristic risk calculation
        const debt_weight = 0.25;
        const crop_loss_weight = 0.20;
        const rainfall_weight = 0.15;
        const income_weight = 0.20;
        const mental_weight = 0.20;
        
        const debt_score = parseFloat(debt_level) / 10.0;
        const crop_score = parseFloat(crop_loss_percent) / 100.0;
        const rainfall_score = Math.abs(parseFloat(rainfall_deviation)) / 100.0;
        const income_score = parseFloat(income_instability) / 10.0;
        const mental_score = (10 - parseFloat(mental_health_score)) / 10.0;
        
        const risk_score_normalized = (
            debt_score * debt_weight +
            crop_score * crop_loss_weight +
            rainfall_score * rainfall_weight +
            income_score * income_weight +
            mental_score * mental_weight
        );
        
        const risk_percentage = Math.min(100, risk_score_normalized * 100);
        
        let risk_bucket;
        if (risk_percentage < 30) {
            risk_bucket = "Low";
        } else if (risk_percentage < 60) {
            risk_bucket = "Medium";
        } else {
            risk_bucket = "High";
        }
        
        const factors = [];
        if (debt_score > 0.6) factors.push("High debt burden");
        if (crop_score > 0.5) factors.push("Significant crop losses");
        if (rainfall_score > 0.4) factors.push("Unpredictable rainfall");
        if (income_score > 0.6) factors.push("Income instability");
        if (mental_score > 0.6) factors.push("Mental health concerns");
        
        const remedies = [];
        if (debt_score > 0.5) {
            remedies.push({
                "icon": "💰",
                "title": "Debt Management",
                "description": "Apply for government debt relief schemes and consider restructuring loans"
            });
        }
        if (crop_score > 0.4) {
            remedies.push({
                "icon": "🌾",
                "title": "Crop Protection",
                "description": "Enroll in crop insurance schemes and diversify farming practices"
            });
        }
        if (rainfall_score > 0.3) {
            remedies.push({
                "icon": "💧",
                "title": "Water Management",
                "description": "Implement rainwater harvesting and drought-resistant farming techniques"
            });
        }
        if (mental_score > 0.4) {
            remedies.push({
                "icon": "🧑‍⚕️",
                "title": "Mental Health Support",
                "description": "Connect with counselors and join farmer support groups"
            });
        }
        
        if (remedies.length === 0) {
            remedies.push({
                "icon": "🌱",
                "title": "Preventive Care",
                "description": "Continue healthy farming practices and stay connected with community"
            });
        }
        
        res.json({
            risk_percentage: Math.round(risk_percentage * 10) / 10,
            risk_bucket: risk_bucket,
            contributing_factors: factors,
            remedies: remedies,
            status: "success"
        });
        
    } catch (error) {
        res.status(400).json({
            error: error.message,
            status: "error"
        });
    }
});

// ====================== API endpoint for government schemes ======================
app.get('/api/schemes', (req, res) => {
    const category = req.query.category;
    if (category) {
        const filtered_schemes = GOVT_SCHEMES.filter(scheme => scheme.category === category);
        res.json(filtered_schemes);
    } else {
        res.json(GOVT_SCHEMES);
    }
});

// ====================== API endpoint for chatbot ======================
app.post('/api/chat', async (req, res) => {
    try {
        const { message = '' } = req.body;
        const user_message = message.toLowerCase();
        
        const responses = {
            'debt': "I understand debt can be overwhelming. Consider applying for the Kisan Credit Card scheme or debt relief programs. Would you like me to show you available schemes?",
            'crop': "Crop losses are heartbreaking. The PM Crop Insurance Scheme can help protect you. Also consider drought-resistant varieties for next season.",
            'rain': "Weather uncertainty is tough for farming. Rainwater harvesting and weather-based insurance can help. Check the Crop Insurance scheme.",
            'money': "Financial stress is common among farmers. PM-KISAN provides Rs. 6000 annually. Also look into subsidized loan schemes.",
            'sad': "It's okay to feel this way. You're not alone. Please consider talking to a counselor. Mental health support is available 24/7 at 1800-XXX-XXXX.",
            'help': "I'm here to support you. You can ask me about government schemes, debt relief, crop protection, or mental health resources. What would you like to know?",
            'hello': "Hello! I'm here to help you with farming support, government schemes, and resources. How can I assist you today?"
        };
        
        let response = "I want to help you. Could you tell me more about your specific concern? I can provide information about debt relief, crop insurance, government schemes, or mental health support.";
        
        for (const [keyword, reply] of Object.entries(responses)) {
            if (user_message.includes(keyword)) {
                response = reply;
                break;
            }
        }

        // ✅ Fallback to Gemini if no keyword matched
        if (response === "I want to help you. Could you tell me more about your specific concern? I can provide information about debt relief, crop insurance, government schemes, or mental health support.") {
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

            const result = await model.generateContent([
                "You are JeevanAI, a helpful assistant for farmers. Provide short, supportive, and practical responses.",
                message
            ]);

            response = result.response.text();
        }
        
        res.json({
            response: response,
            status: "success"
        });
        
    } catch (error) {
        console.error(error);
        res.status(400).json({
            error: error.message,
            status: "error"
        });
    }
});

// ====================== Start Server ======================
app.listen(PORT, () => {
    console.log(`JeevanAI server running on http://localhost:${PORT}`);
});
