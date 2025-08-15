import dotenv from 'dotenv';
import { Telegraf, Markup } from 'telegraf';
import axios from 'axios';

dotenv.config();

const bot = new Telegraf(process.env.BOT_TOKEN);
const API_KEY = process.env.API_KEY;

const userState = {};

const selectCurrencies = ['USD', 'EUR', 'RUB', 'GBP', 'KZT', 'UZS'];
const listCurrencies = ['USD', 'EUR', 'RUB', 'GBP', 'KZT'];

const fmtNum = (n, max = 2) =>
    new Intl.NumberFormat('uz-UZ', { maximumFractionDigits: max }).format(n);

const currencyKeyboard = (perRow = 3) => {
    const rows = [];
    for (let i = 0; i < selectCurrencies.length; i += perRow) {
        rows.push(selectCurrencies.slice(i, i + perRow));
    }
    return Markup.keyboard(rows).resize();
};

const safeReply = async (ctx, text, extra) => {
    try {
        await ctx.reply(text, extra);
    } catch (error) {
        if (error.response?.error_code === 403) {
            console.log(`❌ Foydalanuvchi botni blokladi: ${ctx.chat.id}`);
        } else {
            console.error(error);
        }
    }
};

bot.start((ctx) => {
    userState[ctx.chat.id] = { step: 'from' };
    safeReply(ctx, 'Qaysi valyutadan o‘girmoqchisiz?', currencyKeyboard());
});

bot.command('new', (ctx) => {
    userState[ctx.chat.id] = { step: 'from' };
    safeReply(ctx, 'Yangi hisob: avval manba valyutani tanlang ⤵️', currencyKeyboard());
});

bot.command('list', async (ctx) => {
    try {
        const url = `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/UZS`;
        const res = await axios.get(url);
        const rates = res.data?.conversion_rates;
        if (!rates) return safeReply(ctx, '❌ Kurslarni olishda muammo bo‘ldi.');

        const lines = ['📊 *UZS asosida asosiy valyutalar*:\n'];
        for (const code of listCurrencies) {
            const perUZS = rates[code];
            if (!perUZS) continue;
            const uzsPerCode = 1 / perUZS;
            lines.push(`1 ${code} = ${fmtNum(uzsPerCode)} UZS`);
        }
        safeReply(ctx, lines.join('\n'), { parse_mode: 'Markdown' });
    } catch (e) {
        safeReply(ctx, '❌ Kurslarni olishda xatolik.');
    }
});

bot.on('text', async (ctx) => {
    const chatId = ctx.chat.id;
    const textRaw = (ctx.message.text || '').trim();
    const text = textRaw.toUpperCase();

    if (text.startsWith('/')) return;

    const state = userState[chatId] || { step: 'from' };

    if (state.step === 'from') {
        if (!selectCurrencies.includes(text)) {
            return safeReply(ctx, 'Iltimos, manba valyutani tugmadan tanlang ⤵️', currencyKeyboard());
        }
        state.from = text;
        state.step = 'to';
        userState[chatId] = state;
        return safeReply(ctx, `Qaysi valyutaga o‘girmoqchisiz?`, currencyKeyboard());
    }

    if (state.step === 'to') {
        if (!selectCurrencies.includes(text)) {
            return safeReply(ctx, 'Iltimos, maqsad valyutani tugmadan tanlang ⤵️', currencyKeyboard());
        }
        if (text === state.from) {
            return safeReply(ctx, 'Manba va maqsad bir xil bo‘lmasin, boshqasini tanlang.');
        }
        state.to = text;
        state.step = 'amount';
        userState[chatId] = state;
        return safeReply(ctx, `Miqdor kiriting (${state.from} da):`, Markup.removeKeyboard());
    }

    if (state.step === 'amount') {

        const amount = parseFloat(text.replace(/\s/g, '').replace(',', '.'));

        if (Number.isNaN(amount) || amount <= 0) {
            return safeReply(ctx, 'Iltimos, to‘g‘ri miqdor kiriting (masalan: 150 yoki 150.75).');
        }

        try {
            const url = `https://v6.exchangerate-api.com/v6/${API_KEY}/pair/${state.from}/${state.to}/${amount}`;
            const res = await axios.get(url);
            const result = res.data?.conversion_result;

            if (typeof result !== 'number') {
                safeReply(ctx, '❌ Hisoblashda xatolik.');
            } else {
                const pretty = state.to === 'UZS' ? fmtNum(result) : fmtNum(result, 4);
                safeReply(
                    ctx,
                    `✅ Natija:\n${fmtNum(amount, 4)} ${state.from} = ${pretty} ${state.to}`,
                    Markup.keyboard([['/new', '/list']]).resize()
                );
            }
        } catch (e) {
            safeReply(ctx, '❌ Hisoblashda xatolik yuz berdi.', Markup.keyboard([['/new', '/list']]).resize());
        }

        delete userState[chatId];
        return;
    }

    userState[chatId] = { step: 'from' };
    safeReply(ctx, 'Keling, qaytadan boshlaymiz. Avval manba valyutani tanlang ⤵️', currencyKeyboard());
});

bot.launch();
console.log('Bot ishga tushdi 🚀');
