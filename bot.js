import TelegramBot from 'node-telegram-bot-api';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// dotenv konfiguratsiyasi
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const token = process.env.BOT_TOKEN;
const ADMIN_ID = process.env.ADMIN_ID;

// Tokenlar tekshiruvi
if (!token || !ADMIN_ID) {
    console.error("❌ .env faylida BOT_TOKEN yoki ADMIN_ID kiritilmagan!");
    console.log("🔧 .env faylida quyidagilarni qo'shing:");
    console.log("BOT_TOKEN=your_bot_token_here");
    console.log("ADMIN_ID=your_telegram_user_id_here");
    process.exit(1);
}

// Bot yaratish va xatoliklarni boshqarish
const bot = new TelegramBot(token, { 
    polling: {
        interval: 300,
        autoStart: true
    }
});

// Bot xatoliklarini ushlash
bot.on('polling_error', (error) => {
    console.error('❌ Polling xatoligi:', error.message);
    if (error.code === 'ETELEGRAM' && error.message.includes('401')) {
        console.error('🚨 BOT_TOKEN noto\'g\'ri! @BotFather dan yangi token oling.');
    }
});

bot.on('error', (error) => {
    console.error('❌ Bot xatoligi:', error.message);
});

// 📂 Ma'lumotlar fayli
const DATA_FILE = path.join(__dirname, 'votes.json');

// Agar fayl bo'lmasa yaratamiz yoki votingActive ni tekshiramiz
if (!fs.existsSync(DATA_FILE)) {
    const initialData = {
        votes: {},
        users: {},
        votingActive: true,
        createdAt: new Date().toISOString()
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
    console.log("📁 votes.json fayli yaratildi");
} else {
    // Mavjud faylda votingActive yo'qligini tekshirish
    const data = loadData();
    if (data.votingActive === undefined) {
        data.votingActive = true;
        saveData(data);
        console.log("✅ votingActive = true qilib o'rnatildi");
    }
}

function loadData() {
    try {
        return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    } catch (error) {
        console.error('❌ Ma\'lumotlarni o\'qishda xatolik:', error.message);
        return { votes: {}, users: {}, votingActive: true };
    }
}

function saveData(data) {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('❌ Ma\'lumotlarni saqlashda xatolik:', error.message);
    }
}

// 🎓 Sinflar
const classes = ["11-sinf"];

// 📋 O'quvchilar ro'yxati
const students = [
    "Abdujabborova Zarbegim",
    "Abdujalilov Abdulloh", 
    "Akbarova Saida",
    "Boymurodov Dilhayot",
    "Boymirzayeva Gulyora",
    "Anvarova Muhlisa",
    "Abdumalokov Dadabek",
    "Ortig'aliyev Abdulloh",
    "Qo'chqorboyev Behruz",
    "Mirolimov Behruz",
    "Abdulhayev Shohruz",
    "Qahhorova Dilshoda",
    "Usubjonova Hurshida",
    "Mansurova Gulbahor",
    "Mirzamurodov Shaxriyor",
    "Nomonova Zarnigor",
    "Qobilov Shukurullo",
    "Xayitova Muhsina",
    "Hosilbekova Gulmira",
    "Qambaraliyeva Muslima",
    "Shodmonaliyev Ilhomjon",
    "Olimjonova Muhlisa",
    "Saidahmedova Nafisa",
    "Husanboyeva Ravshanoy",
    "Rahmatullayeva Mohlaroy",
    "Rahimova Nargiza",
    "Eraliyev Akbarbek"
];

// 📚 O'qituvchilar ro'yxati
const teachers = [
    "Ona tili va adabiyot - Almatova Dilafruz",
    "Algebra va geometriya - Hushvaqova Sevara", 
    "O'zbekiston tarixi, Jahon tarixi - Samatov Ixtiyor",
    "Rus tili - Mamarazzaqova Lubov",
    "Ingliz tili - Sodiqova Mavjuda",
    "Jismoniy tarbiya - Abulqosimov Otabek",
    "Kimyo - Holiqova Gulmira",
    "Tarbiya - Samatov Ixtiyot",
    "Huquq - Alimova Yayra",
    "Informatika - Holmirzayev Bobur",
    "Fizika - Qurolov Niyozmat",
    "Biologiya - Qahhorova Gulchehra"
];

// 🏆 Nominatsiyalar
const nominations = [
    "Eng yaxshi fan o'qituvchisi",
    "Eng yaxshi sinf rahbar", 
    "Eng fidoiy o'qituvchi"
];

// Admin tekshirish funksiyasi
function isAdmin(chatId) {
    return chatId.toString() === ADMIN_ID;
}

// 🚀 Start komandasi
bot.onText(/\/start/, async (msg) => {
    const chatId = msg.chat.id;
    const data = loadData();

    try {
        // Ovoz berish faol emasligini tekshirish
        if (!data.votingActive) {
            await bot.sendMessage(chatId, "❌ Ovoz berish to'xtatilgan.");
            return;
        }

        // Allaqachon ovoz berganligini tekshirish
        if (data.users[chatId] && data.users[chatId].completed) {
            await bot.sendMessage(chatId, "✅ Siz allaqachon barcha nominatsiyalar bo'yicha ovoz bergansiz!");
            return;
        }

        // Foydalanuvchini o'chirish (yangi boshlanish uchun)
        if (data.users[chatId]) {
            delete data.users[chatId];
            saveData(data);
        }

        await bot.sendMessage(chatId, 
            "👋 Assalomu alaykum!\n\n" +
            "🎓 Ovoz berish jarayonini boshlash uchun sinfingizni tanlang:", {
            reply_markup: {
                keyboard: classes.map(c => [c]),
                resize_keyboard: true,
                one_time_keyboard: true
            }
        });
    } catch (error) {
        console.error('Start komandasi xatoligi:', error.message);
    }
});

// 🔍 Barcha xabarlarni qayta ishlash
bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text?.trim();
    const data = loadData();

    // Komandalarni e'tiborsiz qoldirish
    if (!text || text.startsWith("/")) return;

    try {
        // Ovoz berish faol emasligini tekshirish
        if (!data.votingActive) {
            await bot.sendMessage(chatId, "❌ Ovoz berish to'xtatilgan.");
            return;
        }

        // Foydalanuvchi ma'lumotlarini olish
        const user = data.users[chatId] || {};

        // 1. SINF TANLASH
        if (!user.class && classes.includes(text)) {
            data.users[chatId] = { 
                class: text,
                step: 'name'
            };
            saveData(data);

            await bot.sendMessage(chatId, 
                `✅ Sinf: *${text}*\n\n` +
                "📝 Endi ismingiz va familiyangizni to'liq kiriting\n" +
                "📋 Masalan: *Abdujalilov Abdulloh*", {
                parse_mode: "Markdown",
                reply_markup: { remove_keyboard: true }
            });
            return;
        }

        // 2. ISM KIRITISH
        if (user.step === 'name' && !user.name) {
            if (students.includes(text)) {
                data.users[chatId].name = text;
                data.users[chatId].step = 'voting';
                data.users[chatId].currentNomination = 0;
                data.users[chatId].votes = {};
                data.users[chatId].startedAt = new Date().toISOString();
                saveData(data);

                const currentNom = nominations[0];
                await bot.sendMessage(chatId, 
                    `✅ Ismingiz tasdiqlandi: *${text}*\n\n` +
                    `🏆 *1-nominatsiya:* ${currentNom}\n\n` +
                    "📚 O'qituvchini tanlang:", {
                    reply_markup: {
                        keyboard: teachers.map(t => [t]),
                        resize_keyboard: true,
                        one_time_keyboard: true
                    },
                    parse_mode: "Markdown"
                });
            } else {
                await bot.sendMessage(chatId, 
                    "❌ Ismingiz ro'yxatda topilmadi.\n\n" +
                    "📝 Iltimos, ismingizni aniq yozing:\n" +
                    "• To'liq ism va familiya\n" +
                    "• Katta-kichik harflarga e'tibor bering\n" +
                    "• Masalan: *Abdujalilov Abdulloh*",
                    { parse_mode: "Markdown" }
                );
            }
            return;
        }

        // 3. OVOZ BERISH JARAYONI
        if (user.step === 'voting' && teachers.includes(text)) {
            const currentNomIndex = user.currentNomination;
            const currentNomination = nominations[currentNomIndex];
            
            // Ovozni saqlash
            const voteKey = `${user.class} - ${currentNomination} - ${text}`;
            data.votes[voteKey] = (data.votes[voteKey] || 0) + 1;
            data.users[chatId].votes[currentNomination] = text;

            const nextNomIndex = currentNomIndex + 1;

            if (nextNomIndex < nominations.length) {
                // Keyingi nominatsiya
                data.users[chatId].currentNomination = nextNomIndex;
                saveData(data);

                const nextNomination = nominations[nextNomIndex];
                await bot.sendMessage(chatId, 
                    `✅ ${currentNomIndex + 1}-nominatsiya uchun ovozingiz qabul qilindi!\n\n` +
                    `🏆 *${nextNomIndex + 1}-nominatsiya:* ${nextNomination}\n\n` +
                    "📚 O'qituvchini tanlang:", {
                    reply_markup: {
                        keyboard: teachers.map(t => [t]),
                        resize_keyboard: true,
                        one_time_keyboard: true
                    },
                    parse_mode: "Markdown"
                });
            } else {
                // Barcha nominatsiyalar yakunlandi
                data.users[chatId].completed = true;
                data.users[chatId].completedAt = new Date().toISOString();
                saveData(data);

                // Yakuniy xabar
                let summary = `🎉 *OVOZ BERISH YAKUNLANDI!*\n\n`;
                summary += `👤 Ism: *${user.name}*\n`;
                summary += `🎓 Sinf: *${user.class}*\n\n`;
                summary += `📊 *Sizning ovozlaringiz:*\n`;
                
                for (let i = 0; i < nominations.length; i++) {
                    const nom = nominations[i];
                    const vote = data.users[chatId].votes[nom];
                    summary += `${i + 1}. ${nom}:\n   👩‍🏫 ${vote}\n\n`;
                }
                
                summary += "✅ Barcha ovozlaringiz muvaffaqiyatli saqlandi!\n";
                summary += "🙏 Ishtirok etganingiz uchun rahmat!";

                await bot.sendMessage(chatId, summary, {
                    reply_markup: { remove_keyboard: true },
                    parse_mode: "Markdown"
                });
            }
            return;
        }

        // Yaroqsiz holat uchun yordam
        if (user.completed) {
            await bot.sendMessage(chatId, "✅ Siz allaqachon barcha nominatsiyalar bo'yicha ovoz bergansiz!");
        } else if (!user.class) {
            await bot.sendMessage(chatId, "🎓 Iltimos, avval sinfingizni tanlang.");
        } else if (user.step === 'name') {
            await bot.sendMessage(chatId, "📝 Iltimos, ismingiz va familiyangizni to'g'ri kiriting.");
        } else {
            await bot.sendMessage(chatId, "❓ Iltimos, ro'yxatdan o'qituvchini tanlang.");
        }

    } catch (error) {
        console.error('Message handler xatoligi:', error.message);
        await bot.sendMessage(chatId, "❌ Xatolik yuz berdi. /start buyrug'ini yuboring.");
    }
});

// 📊 Natijalar - faqat admin
bot.onText(/\/results/, async (msg) => {
    const chatId = msg.chat.id;

    if (!isAdmin(chatId)) {
        await bot.sendMessage(chatId, "❌ Sizga bu komandani ishlatishga ruxsat yo'q.");
        return;
    }

    try {
        const data = loadData();
        let result = "🏆 *OVOZ BERISH NATIJALARI*\n\n";

        if (Object.keys(data.votes).length === 0) {
            result += "📝 Hali ovozlar yo'q.";
        } else {
            // Sinflar va nominatsiyalar bo'yicha guruhlash
            const groupedResults = {};
            
            for (const [key, count] of Object.entries(data.votes)) {
                const [className, nomination, teacher] = key.split(' - ');
                
                if (!groupedResults[className]) {
                    groupedResults[className] = {};
                }
                if (!groupedResults[className][nomination]) {
                    groupedResults[className][nomination] = [];
                }
                
                groupedResults[className][nomination].push({ teacher, count });
            }

            // Har bir sinf va nominatsiya uchun natijalarni ko'rsatish
            for (const [className, classResults] of Object.entries(groupedResults)) {
                result += `🎓 *${className}:*\n\n`;
                
                for (const [nomination, results] of Object.entries(classResults)) {
                    result += `🎯 *${nomination}:*\n`;
                    // Ovozlar bo'yicha tartiblash
                    results.sort((a, b) => b.count - a.count);
                    results.forEach((item, index) => {
                        const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : "📊";
                        result += `${medal} ${item.teacher} — ${item.count} ovoz\n`;
                    });
                    result += "\n";
                }
                result += "─────────────────\n\n";
            }

            // Umumiy statistika
            const totalVotes = Object.values(data.votes).reduce((sum, count) => sum + count, 0);
            const completedUsers = Object.values(data.users).filter(u => u.completed).length;
            const totalUsers = Object.keys(data.users).length;
            
            result += `📈 *UMUMIY STATISTIKA:*\n`;
            result += `👥 Jami foydalanuvchilar: ${totalUsers}\n`;
            result += `✅ Yakunlagan: ${completedUsers}\n`;
            result += `⏳ Jarayonda: ${totalUsers - completedUsers}\n`;
            result += `🗳 Jami ovozlar: ${totalVotes}`;
        }

        // Xabar juda uzun bo'lsa bo'laklarga ajratish
        if (result.length > 4000) {
            const chunks = result.match(/[\s\S]{1,4000}/g) || [];
            for (let chunk of chunks) {
                await bot.sendMessage(chatId, chunk, { parse_mode: "Markdown" });
            }
        } else {
            await bot.sendMessage(chatId, result, { parse_mode: "Markdown" });
        }
    } catch (error) {
        console.error('Results komandasi xatoligi:', error.message);
        await bot.sendMessage(chatId, "❌ Natijalarni olishda xatolik yuz berdi.");
    }
});

// 👥 Foydalanuvchilar ro'yxati - admin
bot.onText(/\/users/, async (msg) => {
    const chatId = msg.chat.id;

    if (!isAdmin(chatId)) {
        await bot.sendMessage(chatId, "❌ Sizga bu komandani ishlatishga ruxsat yo'q.");
        return;
    }

    try {
        const data = loadData();
        const users = Object.values(data.users);
        
        let message = "👥 *FOYDALANUVCHILAR RO'YXATI*\n\n";
        
        if (users.length === 0) {
            message += "📝 Hali foydalanuvchilar yo'q.";
        } else {
            const completedUsers = users.filter(u => u.completed);
            const pendingUsers = users.filter(u => !u.completed);
            
            message += `📊 Jami: ${users.length} | Yakunlagan: ${completedUsers.length} | Jarayonda: ${pendingUsers.length}\n\n`;
            
            if (completedUsers.length > 0) {
                message += `✅ *Yakunlaganlar (${completedUsers.length}):*\n`;
                completedUsers.forEach((user, index) => {
                    message += `${index + 1}. ${user.name || 'Noma\'lum'} (${user.class || 'Sinf tanlanmagan'})\n`;
                });
                message += "\n";
            }
            
            if (pendingUsers.length > 0) {
                message += `⏳ *Jarayonda (${pendingUsers.length}):*\n`;
                pendingUsers.forEach((user, index) => {
                    const step = user.step === 'name' ? 'Ism kiritish' : 
                                user.step === 'voting' ? `${user.currentNomination + 1}-nominatsiya` : 'Boshlash';
                    message += `${index + 1}. ${user.name || 'Noma\'lum'} - ${step}\n`;
                });
            }
        }

        await bot.sendMessage(chatId, message, { parse_mode: "Markdown" });
    } catch (error) {
        console.error('Users komandasi xatoligi:', error.message);
        await bot.sendMessage(chatId, "❌ Foydalanuvchilar ro'yxatini olishda xatolik.");
    }
});

// 🗑 Ovozlarni tozalash - admin
bot.onText(/\/clear/, async (msg) => {
    const chatId = msg.chat.id;

    if (!isAdmin(chatId)) {
        await bot.sendMessage(chatId, "❌ Sizga bu komandani ishlatishga ruxsat yo'q.");
        return;
    }

    try {
        const resetData = {
            votes: {},
            users: {},
            votingActive: true,
            resetAt: new Date().toISOString()
        };
        saveData(resetData);
        
        await bot.sendMessage(chatId, "🗑 Barcha ovozlar va foydalanuvchilar ma'lumotlari tozalandi!");
    } catch (error) {
        console.error('Clear komandasi xatoligi:', error.message);
        await bot.sendMessage(chatId, "❌ Ma'lumotlarni tozalashda xatolik.");
    }
});

// ⏹ Ovoz berishni to'xtatish/ishga tushirish - admin
bot.onText(/\/toggle/, async (msg) => {
    const chatId = msg.chat.id;

    if (!isAdmin(chatId)) {
        await bot.sendMessage(chatId, "❌ Sizga bu komandani ishlatishga ruxsat yo'q.");
        return;
    }

    try {
        const data = loadData();
        data.votingActive = !data.votingActive;
        saveData(data);
        
        const status = data.votingActive ? "ishga tushirildi ✅" : "to'xtatildi ⏹";
        await bot.sendMessage(chatId, `🔄 Ovoz berish ${status}`);
    } catch (error) {
        console.error('Toggle komandasi xatoligi:', error.message);
        await bot.sendMessage(chatId, "❌ Holat o'zgartirishda xatolik.");
    }
});

// ℹ️ Yordam - admin buyruqlari
bot.onText(/\/help/, async (msg) => {
    const chatId = msg.chat.id;
    
    if (isAdmin(chatId)) {
        const helpText = `
🤖 *ADMIN BUYRUQLARI:*

/results - Ovoz berish natijalari
/users - Foydalanuvchilar ro'yxati  
/clear - Barcha ma'lumotlarni tozalash
/toggle - Ovoz berishni to'xtatish/boshlash
/help - Yordam

📊 *ODDIY FOYDALANUVCHILAR:*
/start - Ovoz berishni boshlash
        `;
        await bot.sendMessage(chatId, helpText, { parse_mode: "Markdown" });
    } else {
        await bot.sendMessage(chatId, 
            "🤖 *OVOZ BERISH JARAYONI*\n\n" +
            "/start - Ovoz berishni boshlash\n\n" +
            "📝 *Qadamlar:*\n" +
            "1️⃣ Sinfingizni tanlang\n" +
            "2️⃣ Ismingizni kiriting\n" +
            "3️⃣ 1-nominatsiya uchun o'qituvchi tanlang\n" +
            "4️⃣ 2-nominatsiya uchun o'qituvchi tanlang\n" +
            "5️⃣ 3-nominatsiya uchun o'qituvchi tanlang\n" +
            "6️⃣ Ovoz berish yakunlanadi!\n\n" +
            "🏆 *Nominatsiyalar:*\n" +
            "• Eng yaxshi fan o'qituvchisi\n" +
            "• Eng yaxshi sinf rahbar\n" +
            "• Eng fidoiy o'qituvchi", 
            { parse_mode: "Markdown" }
        );
    }
});

// Bot muvaffaqiyatli ishga tushganda
bot.on('ready', () => {
    console.log("✅ Bot muvaffaqiyatli ishga tushdi!");
});

console.log("🔄 Bot ishga tushirilmoqda...");
console.log(`🤖 Bot tokeni: ${token ? 'Mavjud' : 'Mavjud emas'}`);
console.log(`👤 Admin ID: ${ADMIN_ID || 'Kiritilmagan'}`);

// Ovoz berish holatini tekshirish
const currentData = loadData();
console.log(`🗳 Ovoz berish holati: ${currentData.votingActive ? 'Faol ✅' : 'To\'xtatilgan ❌'}`);
if (!currentData.votingActive) {
    console.log("⚠️  Admin sifatida /toggle buyrug'ini yuboring yoki votes.json faylida votingActive: true qiling");
}