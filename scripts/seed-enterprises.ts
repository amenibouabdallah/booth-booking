import "dotenv/config"
import { registerEntreprise } from "../lib/auth"
import { seedBooths } from "../lib/booth-config"
import { prisma } from "../lib/prisma"

// Enterprise data with their specific booth requirements
const enterprises = [
  {
    name: "Accompany Consulting",
    email: "accompany-consulting@jetxpo.com",
    password: "JetXpo2025!",
    phone: "+216 71 123 001",
    address: "Tunis, Tunisia",
    boothWidth: 3,
    boothCode: "BOOTH_1_01"
  },
  {
    name: "Sopal",
    email: "sopal@jetxpo.com",
    password: "JetXpo2025!",
    phone: "+216 71 123 002",
    address: "Tunis, Tunisia", 
    boothWidth: 4,
    boothCode: "BOOTH_1_02"
  },
  {
    name: "Cafpi",
    email: "cafpi@jetxpo.com",
    password: "JetXpo2025!",
    phone: "+216 71 123 003",
    address: "Tunis, Tunisia",
    boothWidth: 3,
    boothCode: "BOOTH_1_03"
  },
  {
    name: "Everience", 
    email: "everience@jetxpo.com",
    password: "JetXpo2025!",
    phone: "+216 71 123 004",
    address: "Tunis, Tunisia",
    boothWidth: 3,
    boothCode: "BOOTH_1_04"
  },
  {
    name: "RA Global",
    email: "ra-global@jetxpo.com", 
    password: "JetXpo2025!",
    phone: "+216 71 123 005",
    address: "Tunis, Tunisia",
    boothWidth: 3,
    boothCode: "BOOTH_1_05"
  },
  {
    name: "MAE",
    email: "mae@jetxpo.com",
    password: "JetXpo2025!",
    phone: "+216 71 123 006", 
    address: "Tunis, Tunisia",
    boothWidth: 3,
    boothCode: "BOOTH_1_06"
  },
  {
    name: "Worldwide studies",
    email: "worldwide-studies@jetxpo.com",
    password: "JetXpo2025!",
    phone: "+216 71 123 007",
    address: "Tunis, Tunisia",
    boothWidth: 3,
    boothCode: "BOOTH_2_01"
  },
  {
    name: "Fondation canadienne",
    email: "fondation-canadienne@jetxpo.com",
    password: "JetXpo2025!",
    phone: "+216 71 123 008",
    address: "Tunis, Tunisia",
    boothWidth: 3,
    boothCode: "BOOTH_2_02"
  },
  {
    name: "SEBN",
    email: "sebn@jetxpo.com",
    password: "JetXpo2025!",
    phone: "+216 71 123 009",
    address: "Tunis, Tunisia",
    boothWidth: 4,
    boothCode: "BOOTH_2_03"
  },
  {
    name: "Startup village",
    email: "startup-village@jetxpo.com",
    password: "JetXpo2025!",
    phone: "+216 71 123 010",
    address: "Tunis, Tunisia",
    boothWidth: 15,
    boothCode: "BOOTH_1_CENTER"
  },
  {
    name: "Junior Entreprises of tunisia",
    email: "junior-entreprises-of-tunisia@jetxpo.com",
    password: "JetXpo2025!",
    phone: "+216 71 123 011",
    address: "Tunis, Tunisia",
    boothWidth: 3,
    boothCode: "BOOTH_2_04"
  },
  {
    name: "Aneti",
    email: "aneti@jetxpo.com",
    password: "JetXpo2025!",
    phone: "+216 71 123 012",
    address: "Tunis, Tunisia",
    boothWidth: 3,
    boothCode: "BOOTH_2_05"
  },
  {
    name: "Je me suis choisis",
    email: "je-me-suis-choisis@jetxpo.com",
    password: "JetXpo2025!",
    phone: "+216 71 123 013",
    address: "Tunis, Tunisia",
    boothWidth: 3,
    boothCode: "BOOTH_2_06"
  },
  {
    name: "Talys",
    email: "talys@jetxpo.com",
    password: "JetXpo2025!",
    phone: "+216 71 123 014",
    address: "Tunis, Tunisia",
    boothWidth: 3,
    boothCode: "BOOTH_2_07"
  },
  {
    name: "the bridge",
    email: "the-bridge@jetxpo.com",
    password: "JetXpo2025!",
    phone: "+216 71 123 015",
    address: "Tunis, Tunisia",
    boothWidth: 3,
    boothCode: "BOOTH_2_08"
  }
]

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

  console.log("🏗️  Setting up JetXpo booth layout and enterprises...")

  try {
    // First, clear existing data
    console.log("🧹 Clearing existing data...")
    await prisma.booking.deleteMany({})
    await prisma.booth.deleteMany({})
    await prisma.entreprise.deleteMany({})
    
    // Seed the updated booth layout
    console.log("🏢 Creating booth layout...")
    await seedBooths()
    
    // Create all enterprise accounts
    console.log("👥 Creating enterprise accounts...")
    const createdAccounts: any[] = []
    
    for (const enterprise of enterprises) {
      try {
        const created = await registerEntreprise(
          enterprise.name,
          enterprise.email,
          enterprise.password,
          enterprise.phone,
          enterprise.address,
          enterprise.boothWidth, // Add the allowed booth width
        )
        
        createdAccounts.push({
          ...created,
          boothCode: enterprise.boothCode,
          boothWidth: enterprise.boothWidth
        })
        
        console.log(`✅ Created: ${enterprise.name} (${enterprise.boothWidth}m booth)`)
        
        // Add a small delay to prevent overwhelming the system
        await new Promise(resolve => setTimeout(resolve, 100))
        
      } catch (err: any) {
        if (err.message.includes("Email already registered")) {
          console.log(`⚠️  ${enterprise.name} already exists, skipping...`)
        } else {
          console.error(`❌ Failed to create ${enterprise.name}: ${err.message}`)
        }
      }
    }

    console.log("\n🎉 Setup completed successfully!")
    console.log("\n📊 Summary:")
    console.log(`• Total enterprises: ${enterprises.length}`)
    console.log(`• Total booths: ${enterprises.length}`)
    console.log(`• 3m booths: ${enterprises.filter(e => e.boothWidth === 3).length}`)
    console.log(`• 4m booths: ${enterprises.filter(e => e.boothWidth === 4).length}`)
    console.log(`• 15m center booth: ${enterprises.filter(e => e.boothWidth === 15).length}`)
    
    console.log("\n🔑 Enterprise Login Credentials:")
    console.log("Password for all accounts: JetXpo2025!")
    console.log("\nEmails:")
    enterprises.forEach(e => {
      console.log(`• ${e.name}: ${e.email}`)
    })

    console.log("\n💡 Note: Each enterprise can only book their designated booth size.")
    console.log("✨ The system is now ready for JetXpo 2025!")
    
  } catch (error) {
    console.error("❌ Setup failed:", error)
    process.exit(1)
  }
}

main().catch((e) => {
  console.error("Fatal error:", e)
  process.exit(1)
})