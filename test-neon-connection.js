require("dotenv").config();

const http = require("http");
const { neon } = require("@neondatabase/serverless");

const sql = neon(process.env.DATABASE_URL);

const requestHandler = async (req, res) => {
  try {
    const result = await sql`SELECT version()`;
    const { version } = result[0];
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end(`✅ Neon Connection Success!\n\nPostgreSQL Version:\n${version}`);
  } catch (error) {
    res.writeHead(500, { "Content-Type": "text/plain" });
    res.end(`❌ Connection Failed:\n${error.message}`);
  }
};

http.createServer(requestHandler).listen(3000, () => {
  console.log("🧪 Testing Neon connection at http://localhost:3000");
  console.log("DATABASE_URL:", process.env.DATABASE_URL ? "✅ Set" : "❌ Not set");
});
