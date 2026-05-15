const express = require("express");
const cors = require("cors");
const snowflake = require("snowflake-sdk");

const app = express();
app.use(cors());
app.use(express.json());

// ======================
// FUNCIÓN SEGURA (CLAVE)
// ======================
function executeQuery(sql, res) {

    const connection = snowflake.createConnection(config);

    connection.connect((err) => {
        if (err) {
            console.error("❌ ERROR CONEXIÓN:", err);
            return res.status(500).json({
                error: "Snowflake connection failed",
                details: err
            });
        }

        connection.execute({
            sqlText: sql,

            complete: (err, stmt, rows) => {

                // cerrar conexión SIEMPRE
                connection.destroy();

                if (err) {
                    console.error("❌ ERROR QUERY:", err);
                    return res.status(500).json({
                        error: "Query failed",
                        details: err
                    });
                }

                res.json(rows || []);
            }
        });
    });
}

// ======================
// TEST
// ======================
app.get("/", (req, res) => {
    res.json({ ok: true, message: "Servidor funcionando 🚀" });
});

// ======================
// DATA PRINCIPAL
// ======================
app.get("/api/netflix", (req, res) => {

    executeQuery(`
        SELECT *
        FROM NETFLIX_DB.DASHBOARD.NETFLIX_TITLES
        LIMIT 10
    `, res);

});

// ======================
// ESTADÍSTICAS TYPE
// ======================
app.get("/api/stats/type", (req, res) => {

    console.log("📊 Ejecutando TYPE stats");

    executeQuery(`
        SELECT TYPE, COUNT(*) AS TOTAL
        FROM NETFLIX_DB.DASHBOARD.NETFLIX_TITLES
        GROUP BY TYPE
    `, res);

});

// ======================
// ESTADÍSTICAS YEAR
// ======================
app.get("/api/stats/year", (req, res) => {

    console.log("📊 Ejecutando YEAR stats");

    executeQuery(`
        SELECT RELEASE_YEAR AS YEAR, COUNT(*) AS TOTAL
        FROM NETFLIX_DB.DASHBOARD.NETFLIX_TITLES
        GROUP BY RELEASE_YEAR
        ORDER BY RELEASE_YEAR
    `, res);

});

// ======================
// SERVER
// ======================
const PORT = 3001;

app.listen(PORT, () => {
    console.log(`🚀 Backend corriendo en http://localhost:${PORT}`);
});