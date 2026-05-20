import { seedReviewedFractionsSlice } from "../src/features/curriculum/queries";
import { prisma } from "../src/lib/prisma";

async function main() {
  await seedReviewedFractionsSlice();
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
