const express = require("express");
const axios = require("axios");
const mysql = require("mysql2/promise");
const app = express();

app.set("view engine", "ejs");
app.use(express.static("public"));

const pool = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "",
    database: "nasa"
});

async function scrapeAsteroid(){
    try{
        console.log("scraping is started");

        const APIUrl = "https://ssd-api.jpl.nasa.gov/cad.api";

        const response = await axios.get(APIUrl);
        const data = response.data;

        const asteroids = data.data.map(row => ({ 
            des: row[0],
            orbit_id: row[1],
            jd: row[2],
            cd: row[3],
            dist: row[4],
            dist_min: row[5],
            dist_max: row[6],
            v_rel: row[7],
            v_inf: row[8],
            t_sigma_f: row[9],
            h: row[10]
        }));

        const [rows] = await pool.execute("SELECT * FROM asteroids ORDER BY cd DESC");

        if(rows.length === 0){
            await pool.execute(`INSERT INTO asteroids (des, orbit_id, jd, cd, dist, dist_min, dist_max, v_rel, v_inf, t_sigma_f, h) VALUES (?,?, ?, ?, ? ,? ,? ,? ,?, ?, ?)`, [
                asteroids.des, asteroids.orbit_id, asteroids.jd, asteroids.cd, asteroids.dist, asteroids.dist_min, asteroids.dist_max, asteroids.v_rel, asteroids.v_inf, asteroids.t_sigma_f, asteroids.h
            ]);
            console.log("db was saved");
        }else{
            console.log("has been in db");
        }
        console.log("ok");
    }catch (err){
        console.error("Scraping error: ", err.message);
    }
}

app.get("/", async (req, res) => {
    try{
        const [rows] = await pool.execute("SELECT * FROM asteroids ORDER BY date DESC LIMIT 1");
        if (rows.length === 0) {
            return res.render("index", { asteroids:null, error:"DB boş"});
        }
        return res.render("index", {asteroids: rows[0], error:null});
    }catch (err){
        console.error(err);
        return res.render("index", {asteroids:null, error:"DB error"});
    }
});

app.listen()