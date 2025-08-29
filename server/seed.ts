import { db } from "./db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";

async function seedDatabase() {
  console.log("Starting database seed...");

  try {
    // Check if test users already exist
    const existingTestUser = await db.select().from(users).where(eq(users.username, "testuser"));
    const existingPartnerUser = await db.select().from(users).where(eq(users.username, "partner"));

    if (existingTestUser.length === 0) {
      // Create test user
      await db.insert(users).values({
        username: "testuser",
        password: "password123",
        primaryNeed: "Certainty",
        secondaryNeed: "Variety",
        personalityType: "CV",
        completedTestAt: new Date("2024-01-15T10:30:00Z"),
        partnerId: null,
      });
      console.log("Created test user: testuser");
    } else {
      console.log("Test user already exists");
    }

    if (existingPartnerUser.length === 0) {
      // Create partner user
      await db.insert(users).values({
        username: "partner",
        password: "password123",
        primaryNeed: "Love/Connection",
        secondaryNeed: "Growth",
        personalityType: "LG",
        completedTestAt: new Date("2024-01-15T10:30:00Z"),
        partnerId: null,
      });
      console.log("Created partner user: partner");
    } else {
      console.log("Partner user already exists");
    }

    console.log("Database seed completed successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

// Run the seed function
seedDatabase().then(() => {
  console.log("Seed process finished");
  process.exit(0);
}).catch((error) => {
  console.error("Seed process failed:", error);
  process.exit(1);
});