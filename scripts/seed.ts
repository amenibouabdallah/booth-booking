import "dotenv/config"
import { registerEntreprise } from "../lib/auth"
import { seedBooths } from "../lib/booth-config"

async function main() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI
  const jwtSecret = process.env.JWT_SECRET

  if (!mongoUri) {
    console.error("MONGODB_URI (or MONGO_URI) is not set. Aborting.")
    process.exit(1)
  }

  if (!jwtSecret) {
    console.error("JWT_SECRET is not set. Aborting.")
    process.exit(1)
  }

  console.log("🏗️  Seeding booth layout...")
  try {
    await seedBooths()
    console.log("✅ Booth layout seeded successfully!")
  } catch (error) {
    console.error("❌ Failed to seed booths:", error)
  }

  // Sample accounts to create. Adjust emails/passwords before running if needed.
  const accounts = [
    { name: "Example Co", email: "admin@example.com", password: "Password123!" },
    { name: "Acme Ltd", email: "contact@acme.example", password: "Password123!" },
  ]

  console.log("\n👥 Creating sample entreprise accounts...")
  for (const a of accounts) {
    try {
      const created = await registerEntreprise(a.name, a.email, a.password)
      console.log(`✅ Created entreprise: ${created.email} id=${created.id}`)
      console.log(`🔑 Token: ${created.token}`)
    } catch (err: any) {
      console.error(`❌ Failed to create ${a.email}: ${err.message}`)
    }
  }

  console.log("\n🎉 Seeding finished successfully!")
  console.log("\n📊 Booth Configuration Summary:")
  console.log("• Line 1: Premium area with 1 center booth (15m) + 6 surrounding booths (3m-4m)")
  console.log("• Line 2: Standard area with 9 booths (3m-4m)")
  console.log("• Total: 16 exhibition booths available")
  console.log("• Spacing: 0.5m between booths")
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
