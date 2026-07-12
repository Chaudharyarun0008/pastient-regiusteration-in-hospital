const express = require("express");
const path = require("path");
const mongoose = require("mongoose");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// ======================
// MongoDB Connection
// ======================

async function connectDB() {
    try {
        await mongoose.connect(
            "mongodb://divyach2006_db_user:divyaji@ac-67wdlg6-shard-00-00.ack3vvl.mongodb.net:27017,ac-67wdlg6-shard-00-01.ack3vvl.mongodb.net:27017,ac-67wdlg6-shard-00-02.ack3vvl.mongodb.net:27017/hospitalDB?ssl=true&replicaSet=atlas-6ijk6j-shard-0&authSource=admin&appName=Cluster0"
        );

        console.log("✅ MongoDB Connected Successfully");
    } catch (error) {
        console.log("❌ Database Connection Error");
        console.log(error);
    }
}

connectDB();

// ======================
// Patient Schema
// ======================

const patientSchema = new mongoose.Schema({
    patientName: {
        type: String,
        required: true,
        trim: true
    },
    admissionDate: {
        type: String,
        required: true
    },
    illness: {
        type: String,
        required: true,
        trim: true
    }
});

// Model
const Patient = mongoose.model("Patient", patientSchema);

// ======================
// Routes
// ======================

// Home Page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "patient.index.html"));
});

// Register Patient

app.post("/register", async (req, res) => {

    try {

        const { patientName, admissionDate, illness } = req.body;

        if (!patientName || !admissionDate || !illness) {
            return res.send("<h2>All fields are required.</h2>");
        }

        const patient = new Patient({
            patientName,
            admissionDate,
            illness
        });

        await patient.save();

        res.send(`
        <html>
        <head>
        <title>Registration Successful</title>
        </head>

        <body style="font-family:Arial;text-align:center;padding-top:60px;background:#eef7ff;">

        <h2 style="color:green;">
        ✅ Patient Registered Successfully
        </h2>

        <p><strong>Name:</strong> ${patientName}</p>

        <a href="/">Register Another Patient</a>

        </body>
        </html>
        `);

    } catch (error) {

        console.log(error);

        res.send("<h2>Error while saving patient.</h2>");

    }

});

// View Patients

app.get("/patients", async (req, res) => {

    try {

        const patients = await Patient.find().sort({ admissionDate: -1 });

        let output = `
        <html>

        <head>
        <title>Registered Patients</title>
        </head>

        <body style="font-family:Arial;background:#f4f8fb;padding:30px;">

        <h1 style="text-align:center;color:#1565c0;">
        Registered Patients
        </h1>

        `;

        if (patients.length === 0) {

            output += "<h3>No patients registered yet.</h3>";

        } else {

            patients.forEach((patient, index) => {

                output += `

                <div style="
                background:white;
                padding:20px;
                margin:20px auto;
                max-width:500px;
                border-radius:10px;
                box-shadow:0 0 10px rgba(0,0,0,0.15);
                ">

                <h3>Patient ${index + 1}</h3>

                <p><strong>Name:</strong> ${patient.patientName}</p>

                <p><strong>Date of Admission:</strong> ${patient.admissionDate}</p>

                <p><strong>Illness:</strong> ${patient.illness}</p>

                </div>

                `;

            });

        }

        output += `

        <div style="text-align:center;">
        <a href="/">⬅ Back to Home</a>
        </div>

        </body>
        </html>

        `;

        res.send(output);

    } catch (error) {

        console.log(error);

        res.send("<h2>Error fetching patients.</h2>");

    }

});

// ======================
// Server
// ======================

app.listen(PORT, () => {

    console.log(`🚀 Server Running at http://localhost:${PORT}`);

});