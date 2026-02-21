const express = require("express");
const bodyParser = require("body-parser");
const { Client, GatewayIntentBits, ActivityType } = require("discord.js");
const { users } = require("./accounts");

const app = express();

app.use(bodyParser.json());
app.use(express.static(__dirname));

let botClient = null;

// LOGIN
app.post("/login", (req, res) => {
    const { username, password } = req.body;

    const user = users.find(
        u => u.username === username && u.password === password
    );

    if (user) {
        res.json({ success: true });
    } else {
        res.json({ success: false });
    }
});

// START BOT
app.post("/start", async (req, res) => {
    const { token, activity, status } = req.body;

    try {
        if (botClient) {
            await botClient.destroy();
        }

        botClient = new Client({
            intents: [GatewayIntentBits.Guilds]
        });

        botClient.once("ready", () => {

            botClient.user.setPresence({
                status: status || "online",
                activities: [
                    {
                        name: activity || "Ghost4Host",
                        type: ActivityType.Playing
                    }
                ]
            });

            console.log("Bot Online");
        });

        await botClient.login(token);

        res.json({ success: true });

    } catch (err) {
        console.log(err);
        res.json({ success: false });
    }
});

// STOP BOT
app.post("/stop", async (req, res) => {
    if (botClient) {
        await botClient.destroy();
        botClient = null;
    }
    res.json({ success: true });
});

app.listen(3000, () => {
    console.log("Ghost4Host Running → http://localhost:3000");
});