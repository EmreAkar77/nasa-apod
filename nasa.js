const express = require("express");
const axios = require("axios");
const mysql = require("mysql2/promise");
require("dotenv").config();

const app = express();

app.set("view engine", "ejs");
app.use(express.static("public"));

const pool = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "",
    database: "nasa"
});

async function scrapeNASA() {
    try {
        console.log("apod scraping is startted");

        const apiKey = process.env.API_KEY;
        const APIUrl = `https://api.nasa.gov/planetary/apod?api_key=${apiKey}`;

        const response = await axios.get(APIUrl);
        const data = response.data;

        const nasa = {
            title: data.title || "",
            explanation: data.explanation || "",
            date: new Date(data.date).toISOString().split("T")[0],
            url: data.url || "",
            hdurl: data.hdurl || data.url,
            copyright: data.copyright || "NASA"
        };

        const [rows] = await pool.execute(
            "SELECT * FROM apod WHERE date = ?",
            [nasa.date]
        );

        if (rows.length === 0) {
            await pool.execute(
                `INSERT INTO apod (title, explanation, date, url, hdurl, copyright)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    nasa.title,
                    nasa.explanation,
                    nasa.date,
                    nasa.url,
                    nasa.hdurl,
                    nasa.copyright
                ]
            );
            console.log("apod db was saved");
        } else {
            console.log("apod has been in db");
        }

        console.log("ok");

    } catch (err) {
        console.error("Scraping error:", err.message);
    }
}

async function scrapeAsteroid(){
    try{
        console.log("asteroids scraping is started");

        const APIUrl = "https://ssd-api.jpl.nasa.gov/cad.api";

        const response = await axios.get(APIUrl);
        const data = response.data;

        const asteroids = data.data.map(row => {
            const rawCd = row[3];
            const months = {Jan:"01", Feb:"02", Mar:"03", Apr:"04", May:"05", Jun:"06", Jul:"07", Aug:"08", Sep:"09", Oct:"10", Nov:"11", Dec:"12"};
            const cd = rawCd.replace(/(\d{4})-([A-Za-z]{3})-(\d{2})/, (_, y, m, d) => `${y}-${months[m]}-${d}`);

            return {

            des: row[0],
            orbit_id: row[1],
            jd: row[2],
            cd: cd,
            dist: row[4],
            dist_min: row[5],
            dist_max: row[6],
            v_rel: row[7],
            v_inf: row[8],
            t_sigma_f: row[9],
            h: row[10]
            }
        });

        for (const asteroid of asteroids){
            const [rows] = await pool.execute("SELECT * FROM asteroids WHERE des = ? AND cd = ?", [asteroid.des, asteroid.cd]);

            if(rows.length === 0){
                await pool.execute(`INSERT INTO asteroids (des, orbit_id, jd, cd, dist, dist_min, dist_max, v_rel, v_inf, t_sigma_f, h) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [asteroid.des, asteroid.orbit_id, asteroid.jd, asteroid.cd, asteroid.dist, asteroid.dist_min, asteroid.dist_max, asteroid.v_rel, asteroid.v_inf, asteroid.t_sigma_f, asteroid.h]
                );
            } 
        }
        console.log("asteroid scraping ok");
    }catch (err){
        console.error("Scraping error: ", err.message);
    }
}

app.get("/", async (req, res) => {
    try {
        const [apod] = await pool.execute("SELECT * FROM apod ORDER BY date DESC LIMIT 1");
        const [asteroids] = await pool.execute("SELECT * FROM asteroids ORDER BY cd ASC LIMIT 10");

        return res.render("index", { nasa: apod[0], asteroids:asteroids ,error: null });

    } catch (err) {
        console.error(err);
        return res.render("index", { nasa: null, asteroids:[], error: "DB hatası" });
    }
});

app.listen(3000, async () => {
    console.log("App running on 3000");
    await scrapeNASA();
    await scrapeAsteroid();
});