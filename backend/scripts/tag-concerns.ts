/*
 * Tags the existing catalogue tests with health concerns, once.
 *
 *   npm run tag-concerns            shows what would change
 *   npm run tag-concerns -- --apply  saves it
 *
 * PowerShell drops a bare --, so there write: npm run tag-concerns '--' --apply
 *
 * Only tests with no concerns yet are changed, so tags set in the admin
 * screen are never overwritten. Nothing is deleted.
 */

import mongoose from "mongoose";

import { connectDB } from "@/lib/mongodb/connection";

import Service from "@/models/service";
import { Concern } from "@/types/concerns";

// By the test's slug.
const TAGS: Record<string, Concern[]> = {
  "complete-blood-count": ["blood", "full-body"],
  "blood-sugar-test": ["blood", "diabetes"],
  "lipid-profile": ["heart", "full-body"],
  "thyroid-profile": ["thyroid", "full-body"],
  "vitamin-d-test": ["vitamins", "blood"],
  ecg: ["heart"],
  "health-checkup": ["full-body"],
};

async function tagConcerns() {
  const apply = process.argv.includes("--apply");

  await connectDB();

  const services = await Service.find({}).select("name slug concerns").lean();

  let changed = 0;

  for (const service of services) {
    const tags = TAGS[service.slug];

    if (!tags) {
      console.log(`  skip  ${service.name}: not in the list, tag it in the admin screen`);
      continue;
    }

    if (service.concerns?.length) {
      console.log(`  keep  ${service.name}: already ${service.concerns.join(", ")}`);
      continue;
    }

    if (!apply) {
      console.log(`  would set  ${service.name}: ${tags.join(", ")}`);
      changed++;
      continue;
    }

    // Tests from before concerns existed have no field at all.
    const result = await Service.updateOne(
      {
        _id: service._id,
        $or: [{ concerns: { $exists: false } }, { concerns: { $size: 0 } }],
      },
      { $set: { concerns: tags } }
    );

    if (result.modifiedCount === 1) {
      console.log(`  set   ${service.name}: ${tags.join(", ")}`);
      changed++;
    } else {
      console.log(`  skip  ${service.name}: changed by someone else meanwhile`);
    }
  }

  console.log(
    apply
      ? `\n${changed} tests tagged.`
      : `\n${changed} tests would be tagged. Run again with -- --apply to save.`
  );
}

tagConcerns()
  .catch((error) => {
    console.error("Tagging failed:", error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
