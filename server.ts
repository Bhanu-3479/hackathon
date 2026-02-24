import express from "express";
import session from "express-session";
import { createServer as createViteServer } from "vite";
import pg from "pg";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { Pool } = pg;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS hospitals (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      subdomain TEXT UNIQUE NOT NULL,
      logo_url TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      hospital_id INTEGER,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT CHECK(role IN ('super_admin', 'hospital_admin', 'doctor', 'patient', 'staff', 'pharmacist')) NOT NULL,
      password TEXT NOT NULL,
      specialization TEXT,
      phone TEXT,
      experience TEXT,
      FOREIGN KEY(hospital_id) REFERENCES hospitals(id)
    );

    ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
    ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('super_admin', 'hospital_admin', 'doctor', 'patient', 'staff', 'pharmacist'));

    CREATE TABLE IF NOT EXISTS patients (
      id SERIAL PRIMARY KEY,
      hospital_id INTEGER,
      user_id INTEGER,
      uid TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      dob DATE,
      gender TEXT,
      blood_group TEXT,
      phone TEXT,
      address TEXT,
      FOREIGN KEY(hospital_id) REFERENCES hospitals(id),
      FOREIGN KEY(user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id SERIAL PRIMARY KEY,
      hospital_id INTEGER,
      patient_id INTEGER,
      doctor_id INTEGER,
      appointment_date TIMESTAMP NOT NULL,
      status TEXT DEFAULT 'scheduled',
      reason TEXT,
      FOREIGN KEY(hospital_id) REFERENCES hospitals(id),
      FOREIGN KEY(patient_id) REFERENCES patients(id),
      FOREIGN KEY(doctor_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS suppliers (
      id SERIAL PRIMARY KEY,
      hospital_id INTEGER,
      name TEXT NOT NULL,
      contact_person TEXT,
      phone TEXT,
      email TEXT,
      address TEXT,
      FOREIGN KEY(hospital_id) REFERENCES hospitals(id)
    );

    CREATE TABLE IF NOT EXISTS medicines (
      id SERIAL PRIMARY KEY,
      hospital_id INTEGER,
      name TEXT NOT NULL,
      category TEXT,
      manufacturer TEXT,
      unit_price DECIMAL(10, 2) NOT NULL,
      stock_quantity INTEGER NOT NULL DEFAULT 0,
      min_stock_level INTEGER NOT NULL DEFAULT 10,
      expiry_date DATE,
      supplier_id INTEGER,
      FOREIGN KEY(hospital_id) REFERENCES hospitals(id),
      FOREIGN KEY(supplier_id) REFERENCES suppliers(id)
    );

    CREATE TABLE IF NOT EXISTS op_ip_records (
      id SERIAL PRIMARY KEY,
      hospital_id INTEGER,
      patient_id INTEGER,
      doctor_id INTEGER,
      record_type TEXT CHECK(record_type IN ('OP', 'IP')) NOT NULL,
      admission_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      discharge_date TIMESTAMP,
      diagnosis TEXT,
      notes TEXT,
      FOREIGN KEY(hospital_id) REFERENCES hospitals(id),
      FOREIGN KEY(patient_id) REFERENCES patients(id),
      FOREIGN KEY(doctor_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS billing (
      id SERIAL PRIMARY KEY,
      hospital_id INTEGER,
      patient_id INTEGER,
      amount DECIMAL(10, 2) NOT NULL,
      status TEXT CHECK(status IN ('pending', 'paid', 'cancelled')) DEFAULT 'pending',
      date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      description TEXT,
      FOREIGN KEY(hospital_id) REFERENCES hospitals(id),
      FOREIGN KEY(patient_id) REFERENCES patients(id)
    );

    CREATE TABLE IF NOT EXISTS pharmacy_sales (
      id SERIAL PRIMARY KEY,
      hospital_id INTEGER,
      patient_id INTEGER,
      medicine_id INTEGER,
      quantity INTEGER NOT NULL,
      total_price DECIMAL(10, 2) NOT NULL,
      sale_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(hospital_id) REFERENCES hospitals(id),
      FOREIGN KEY(patient_id) REFERENCES patients(id),
      FOREIGN KEY(medicine_id) REFERENCES medicines(id)
    );

    ALTER TABLE hospitals ENABLE ROW LEVEL SECURITY;
    ALTER TABLE users ENABLE ROW LEVEL SECURITY;
    ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
    ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
    ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
    ALTER TABLE medicines ENABLE ROW LEVEL SECURITY;
    ALTER TABLE op_ip_records ENABLE ROW LEVEL SECURITY;
    ALTER TABLE billing ENABLE ROW LEVEL SECURITY;
    ALTER TABLE pharmacy_sales ENABLE ROW LEVEL SECURITY;
  `);

  const { rows } = await pool.query("SELECT COUNT(*) as count FROM hospitals");
  if (parseInt(rows[0].count) === 0) {
    await pool.query("INSERT INTO hospitals (name, subdomain) VALUES ($1, $2)", ["City General Hospital", "city-general"]);
    await pool.query("INSERT INTO hospitals (name, subdomain) VALUES ($1, $2)", ["St. Mary's Medical Center", "st-marys"]);
    
    await pool.query("INSERT INTO users (name, email, role, password) VALUES ($1, $2, $3, $4)", ["Super Admin", "admin@hms.com", "super_admin", "password"]);
    
    await pool.query("INSERT INTO users (hospital_id, name, email, role, password) VALUES ($1, $2, $3, $4, $5)", [1, "City Admin", "city@hms.com", "hospital_admin", "password"]);
    
    await pool.query("INSERT INTO users (hospital_id, name, email, role, password, specialization, phone, experience) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)", [1, "Dr. Sarah Wilson", "sarah@hms.com", "doctor", "password", "Cardiology", "+1 234 567 8901", "12 years"]);
    await pool.query("INSERT INTO users (hospital_id, name, email, role, password, specialization, phone, experience) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)", [1, "Dr. James Miller", "james@hms.com", "doctor", "password", "Neurology", "+1 234 567 8902", "8 years"]);
  }
}

async function startServer() {
  await initDb();
  
  const app = express();
  const PORT = 3000;

  app.set('trust proxy', 1);
  app.use(session({
    secret: 'medisync-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: true,
      sameSite: 'none',
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  }));

  app.use(express.json());

  // API Routes
  app.get("/api/hospitals", async (req, res) => {
    const { rows } = await pool.query(`
      SELECT h.*, 
             (SELECT email FROM users u WHERE u.hospital_id = h.id AND u.role = 'hospital_admin' LIMIT 1) as admin_email
      FROM hospitals h
    `);
    res.json(rows);
  });

  app.patch("/api/hospitals/:id", async (req, res) => {
    const { id } = req.params;
    const { name, subdomain, logo_url, admin_email, admin_password } = req.body;
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("UPDATE hospitals SET name = $1, subdomain = $2, logo_url = $3 WHERE id = $4", [name, subdomain, logo_url, id]);
      
      if (admin_email) {
        const { rows } = await client.query("SELECT id FROM users WHERE hospital_id = $1 AND role = 'hospital_admin' LIMIT 1", [id]);
        if (rows.length > 0) {
          if (admin_password) {
            await client.query("UPDATE users SET email = $1, password = $2 WHERE id = $3", [admin_email, admin_password, rows[0].id]);
          } else {
            await client.query("UPDATE users SET email = $1 WHERE id = $2", [admin_email, rows[0].id]);
          }
        } else {
          if (admin_password) {
            await client.query("INSERT INTO users (hospital_id, name, email, role, password) VALUES ($1, $2, $3, $4, $5)", [id, "Hospital Admin", admin_email, "hospital_admin", admin_password]);
          }
        }
      }
      
      await client.query('COMMIT');
      res.json({ success: true });
    } catch (error) {
      await client.query('ROLLBACK');
      console.error("Error updating hospital:", error);
      res.status(500).json({ error: "Failed to update hospital" });
    } finally {
      client.release();
    }
  });

  app.post("/api/hospitals", async (req, res) => {
    const { name, subdomain, logo_url, admin_email, admin_password } = req.body;
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query("INSERT INTO hospitals (name, subdomain, logo_url) VALUES ($1, $2, $3) RETURNING id", [name, subdomain, logo_url]);
      const hospitalId = rows[0].id;
      
      if (admin_email && admin_password) {
        await client.query("INSERT INTO users (hospital_id, name, email, role, password) VALUES ($1, $2, $3, $4, $5)", [hospitalId, "Hospital Admin", admin_email, "hospital_admin", admin_password]);
      }
      
      await client.query('COMMIT');
      res.json({ id: hospitalId });
    } catch (error) {
      await client.query('ROLLBACK');
      console.error("Error creating hospital:", error);
      res.status(500).json({ error: "Failed to create hospital" });
    } finally {
      client.release();
    }
  });

  app.delete("/api/hospitals/:id", async (req, res) => {
    const { id } = req.params;
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("DELETE FROM appointments WHERE hospital_id = $1", [id]);
      await client.query("DELETE FROM patients WHERE hospital_id = $1", [id]);
      await client.query("DELETE FROM users WHERE hospital_id = $1", [id]);
      await client.query("DELETE FROM hospitals WHERE id = $1", [id]);
      await client.query('COMMIT');
      res.json({ success: true });
    } catch (error) {
      await client.query('ROLLBACK');
      console.error("Error deleting hospital:", error);
      res.status(500).json({ error: "Failed to delete hospital" });
    } finally {
      client.release();
    }
  });

  // Auth Routes
  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const { rows } = await pool.query("SELECT * FROM users WHERE email = $1 AND password = $2", [email, password]);
    const user = rows[0];

    if (user) {
      (req.session as any).userId = user.id;
      (req.session as any).hospital_id = user.hospital_id;
      (req.session as any).role = user.role;
      (req.session as any).userName = user.name;
      res.json({ success: true, user: { id: user.id, name: user.name, role: user.role, hospital_id: user.hospital_id } });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Could not log out" });
      }
      res.json({ success: true });
    });
  });

  app.get("/api/auth/me", (req, res) => {
    if ((req.session as any).userId) {
      res.json({
        user: {
          id: (req.session as any).userId,
          name: (req.session as any).userName,
          role: (req.session as any).role,
          hospital_id: (req.session as any).hospital_id
        }
      });
    } else {
      res.status(401).json({ error: "Not authenticated" });
    }
  });

  app.get("/api/hospitals/:id/stats", async (req, res) => {
    const { id } = req.params;
    const patientCount = await pool.query("SELECT COUNT(*) as count FROM patients WHERE hospital_id = $1", [id]);
    const appointmentCount = await pool.query("SELECT COUNT(*) as count FROM appointments WHERE hospital_id = $1", [id]);
    const doctorCount = await pool.query("SELECT COUNT(*) as count FROM users WHERE hospital_id = $1 AND role = 'doctor'", [id]);
    
    res.json({
      patients: parseInt(patientCount.rows[0].count),
      appointments: parseInt(appointmentCount.rows[0].count),
      doctors: parseInt(doctorCount.rows[0].count)
    });
  });

  app.get("/api/hospitals/:id/patients", async (req, res) => {
    const { id } = req.params;
    const { rows } = await pool.query("SELECT * FROM patients WHERE hospital_id = $1", [id]);
    res.json(rows);
  });

  app.get("/api/hospitals/:id/doctors", async (req, res) => {
    const { id } = req.params;
    const { rows } = await pool.query("SELECT id, name, email, specialization, phone, experience FROM users WHERE hospital_id = $1 AND role = 'doctor'", [id]);
    res.json(rows);
  });

  app.post("/api/hospitals/:id/doctors", async (req, res) => {
    const { id } = req.params;
    const { name, email, specialization, phone, experience } = req.body;
    const password = "password"; // Default password for new doctors
    const { rows } = await pool.query("INSERT INTO users (hospital_id, name, email, role, password, specialization, phone, experience) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id", [id, name, email, "doctor", password, specialization, phone, experience]);
    res.json({ id: rows[0].id });
  });

  app.get("/api/hospitals/:id/appointments", async (req, res) => {
    const { id } = req.params;
    const { rows } = await pool.query(`
      SELECT a.*, p.name as patient_name, u.name as doctor_name 
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN users u ON a.doctor_id = u.id
      WHERE a.hospital_id = $1
      ORDER BY a.appointment_date DESC
    `, [id]);
    res.json(rows);
  });

  app.post("/api/hospitals/:id/appointments", async (req, res) => {
    const { id } = req.params;
    const { patient_id, doctor_id, appointment_date, reason } = req.body;
    const { rows } = await pool.query("INSERT INTO appointments (hospital_id, patient_id, doctor_id, appointment_date, reason) VALUES ($1, $2, $3, $4, $5) RETURNING id", [id, patient_id, doctor_id, appointment_date, reason]);
    res.json({ id: rows[0].id });
  });

  app.post("/api/hospitals/:id/patients", async (req, res) => {
    const { id } = req.params;
    const { name, dob, gender, blood_group, phone, address } = req.body;
    const uid = "PAT-" + Math.random().toString(36).substring(2, 9).toUpperCase();
    const { rows } = await pool.query("INSERT INTO patients (hospital_id, uid, name, dob, gender, blood_group, phone, address) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id", [id, uid, name, dob, gender, blood_group, phone, address]);
    res.json({ id: rows[0].id, uid });
  });

  app.patch("/api/patients/:id", async (req, res) => {
    const { id } = req.params;
    const { name, dob, gender, blood_group, phone, address } = req.body;
    await pool.query("UPDATE patients SET name = $1, dob = $2, gender = $3, blood_group = $4, phone = $5, address = $6 WHERE id = $7", [name, dob, gender, blood_group, phone, address, id]);
    res.json({ success: true });
  });

  app.delete("/api/patients/:id", async (req, res) => {
    const { id } = req.params;
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("DELETE FROM appointments WHERE patient_id = $1", [id]);
      await client.query("DELETE FROM patients WHERE id = $1", [id]);
      await client.query('COMMIT');
      res.json({ success: true });
    } catch (error) {
      await client.query('ROLLBACK');
      console.error("Error deleting patient:", error);
      res.status(500).json({ error: "Failed to delete patient" });
    } finally {
      client.release();
    }
  });

  app.patch("/api/doctors/:id", async (req, res) => {
    const { id } = req.params;
    const { name, email, specialization, phone, experience } = req.body;
    try {
      await pool.query("UPDATE users SET name = $1, email = $2, specialization = $3, phone = $4, experience = $5 WHERE id = $6 AND role = 'doctor'", [name, email, specialization, phone, experience, id]);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating doctor:", error);
      res.status(500).json({ error: "Failed to update doctor" });
    }
  });

  app.patch("/api/appointments/:id", async (req, res) => {
    const { id } = req.params;
    const { appointment_date, reason, status } = req.body;
    try {
      await pool.query("UPDATE appointments SET appointment_date = $1, reason = $2, status = $3 WHERE id = $4", [appointment_date, reason, status, id]);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating appointment:", error);
      res.status(500).json({ error: "Failed to update appointment" });
    }
  });

  app.delete("/api/doctors/:id", async (req, res) => {
    const { id } = req.params;
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("DELETE FROM appointments WHERE doctor_id = $1", [id]);
      await client.query("DELETE FROM users WHERE id = $1 AND role = 'doctor'", [id]);
      await client.query('COMMIT');
      res.json({ success: true });
    } catch (error) {
      await client.query('ROLLBACK');
      console.error("Error deleting doctor:", error);
      res.status(500).json({ error: "Failed to delete doctor" });
    } finally {
      client.release();
    }
  });

  app.delete("/api/appointments/:id", async (req, res) => {
    const { id } = req.params;
    try {
      await pool.query("DELETE FROM appointments WHERE id = $1", [id]);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting appointment:", error);
      res.status(500).json({ error: "Failed to delete appointment" });
    }
  });

  // Pharmacy & Inventory Routes
  app.get("/api/hospitals/:id/medicines", async (req, res) => {
    const { id } = req.params;
    const { rows } = await pool.query("SELECT * FROM medicines WHERE hospital_id = $1", [id]);
    res.json(rows);
  });

  app.post("/api/hospitals/:id/medicines", async (req, res) => {
    const { id } = req.params;
    const { name, category, manufacturer, unit_price, stock_quantity, min_stock_level, expiry_date, supplier_id } = req.body;
    try {
      const { rows } = await pool.query(
        "INSERT INTO medicines (hospital_id, name, category, manufacturer, unit_price, stock_quantity, min_stock_level, expiry_date, supplier_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *",
        [id, name, category, manufacturer, unit_price, stock_quantity, min_stock_level, expiry_date, supplier_id]
      );
      res.json(rows[0]);
    } catch (error) {
      console.error("Error adding medicine:", error);
      res.status(500).json({ error: "Failed to add medicine" });
    }
  });

  app.patch("/api/medicines/:id", async (req, res) => {
    const { id } = req.params;
    const { name, category, manufacturer, unit_price, stock_quantity, min_stock_level, expiry_date, supplier_id } = req.body;
    try {
      const { rows } = await pool.query(
        "UPDATE medicines SET name = $1, category = $2, manufacturer = $3, unit_price = $4, stock_quantity = $5, min_stock_level = $6, expiry_date = $7, supplier_id = $8 WHERE id = $9 RETURNING *",
        [name, category, manufacturer, unit_price, stock_quantity, min_stock_level, expiry_date, supplier_id, id]
      );
      res.json(rows[0]);
    } catch (error) {
      console.error("Error updating medicine:", error);
      res.status(500).json({ error: "Failed to update medicine" });
    }
  });

  app.delete("/api/medicines/:id", async (req, res) => {
    const { id } = req.params;
    try {
      await pool.query("DELETE FROM medicines WHERE id = $1", [id]);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting medicine:", error);
      res.status(500).json({ error: "Failed to delete medicine" });
    }
  });

  // Suppliers Routes
  app.get("/api/hospitals/:id/suppliers", async (req, res) => {
    const { id } = req.params;
    const { rows } = await pool.query("SELECT * FROM suppliers WHERE hospital_id = $1", [id]);
    res.json(rows);
  });

  app.post("/api/hospitals/:id/suppliers", async (req, res) => {
    const { id } = req.params;
    const { name, contact_person, phone, email, address } = req.body;
    try {
      const { rows } = await pool.query(
        "INSERT INTO suppliers (hospital_id, name, contact_person, phone, email, address) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
        [id, name, contact_person, phone, email, address]
      );
      res.json(rows[0]);
    } catch (error) {
      console.error("Error adding supplier:", error);
      res.status(500).json({ error: "Failed to add supplier" });
    }
  });

  app.patch("/api/suppliers/:id", async (req, res) => {
    const { id } = req.params;
    const { name, contact_person, phone, email, address } = req.body;
    try {
      const { rows } = await pool.query(
        "UPDATE suppliers SET name = $1, contact_person = $2, phone = $3, email = $4, address = $5 WHERE id = $6 RETURNING *",
        [name, contact_person, phone, email, address, id]
      );
      res.json(rows[0]);
    } catch (error) {
      console.error("Error updating supplier:", error);
      res.status(500).json({ error: "Failed to update supplier" });
    }
  });

  app.delete("/api/suppliers/:id", async (req, res) => {
    const { id } = req.params;
    try {
      await pool.query("DELETE FROM suppliers WHERE id = $1", [id]);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting supplier:", error);
      res.status(500).json({ error: "Failed to delete supplier" });
    }
  });

  // Pharmacy Sales Routes
  app.get("/api/hospitals/:id/pharmacy_sales", async (req, res) => {
    const { id } = req.params;
    const { rows } = await pool.query("SELECT ps.*, m.name as medicine_name, p.name as patient_name FROM pharmacy_sales ps JOIN medicines m ON ps.medicine_id = m.id JOIN patients p ON ps.patient_id = p.id WHERE ps.hospital_id = $1", [id]);
    res.json(rows);
  });

  app.post("/api/hospitals/:id/pharmacy_sales", async (req, res) => {
    const { id } = req.params;
    const { patient_id, medicine_id, quantity, total_price } = req.body;
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query(
        "INSERT INTO pharmacy_sales (hospital_id, patient_id, medicine_id, quantity, total_price) VALUES ($1, $2, $3, $4, $5) RETURNING *",
        [id, patient_id, medicine_id, quantity, total_price]
      );
      await client.query(
        "UPDATE medicines SET stock_quantity = stock_quantity - $1 WHERE id = $2",
        [quantity, medicine_id]
      );
      await client.query('COMMIT');
      res.json(rows[0]);
    } catch (error) {
      await client.query('ROLLBACK');
      console.error("Error adding pharmacy sale:", error);
      res.status(500).json({ error: "Failed to add pharmacy sale" });
    } finally {
      client.release();
    }
  });

  // OP/IP Records Routes
  app.get("/api/hospitals/:id/op_ip_records", async (req, res) => {
    const { id } = req.params;
    const { rows } = await pool.query("SELECT r.*, p.name as patient_name, d.name as doctor_name FROM op_ip_records r JOIN patients p ON r.patient_id = p.id JOIN users d ON r.doctor_id = d.id WHERE r.hospital_id = $1", [id]);
    res.json(rows);
  });

  app.post("/api/hospitals/:id/op_ip_records", async (req, res) => {
    const { id } = req.params;
    const { patient_id, doctor_id, record_type, admission_date, discharge_date, diagnosis, notes } = req.body;
    try {
      const { rows } = await pool.query(
        "INSERT INTO op_ip_records (hospital_id, patient_id, doctor_id, record_type, admission_date, discharge_date, diagnosis, notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *",
        [id, patient_id, doctor_id, record_type, admission_date, discharge_date, diagnosis, notes]
      );
      res.json(rows[0]);
    } catch (error) {
      console.error("Error adding record:", error);
      res.status(500).json({ error: "Failed to add record" });
    }
  });

  app.patch("/api/op_ip_records/:id", async (req, res) => {
    const { id } = req.params;
    const { discharge_date, diagnosis, notes } = req.body;
    try {
      const { rows } = await pool.query(
        "UPDATE op_ip_records SET discharge_date = $1, diagnosis = $2, notes = $3 WHERE id = $4 RETURNING *",
        [discharge_date, diagnosis, notes, id]
      );
      res.json(rows[0]);
    } catch (error) {
      console.error("Error updating record:", error);
      res.status(500).json({ error: "Failed to update record" });
    }
  });

  // Billing Routes
  app.get("/api/hospitals/:id/billing", async (req, res) => {
    const { id } = req.params;
    const { rows } = await pool.query("SELECT b.*, p.name as patient_name FROM billing b JOIN patients p ON b.patient_id = p.id WHERE b.hospital_id = $1", [id]);
    res.json(rows);
  });

  app.post("/api/hospitals/:id/billing", async (req, res) => {
    const { id } = req.params;
    const { patient_id, amount, status, description } = req.body;
    try {
      const { rows } = await pool.query(
        "INSERT INTO billing (hospital_id, patient_id, amount, status, description) VALUES ($1, $2, $3, $4, $5) RETURNING *",
        [id, patient_id, amount, status, description]
      );
      res.json(rows[0]);
    } catch (error) {
      console.error("Error adding billing:", error);
      res.status(500).json({ error: "Failed to add billing" });
    }
  });

  app.patch("/api/billing/:id", async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
      const { rows } = await pool.query(
        "UPDATE billing SET status = $1 WHERE id = $2 RETURNING *",
        [status, id]
      );
      res.json(rows[0]);
    } catch (error) {
      console.error("Error updating billing:", error);
      res.status(500).json({ error: "Failed to update billing" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
