// import { Router, type IRouter } from "express";
// import multer from "multer";
// import { db, detectionsTable } from "@workspace/db";
// import { DetectByFeaturesBody, DetectByImageResponse, DetectByFeaturesResponse } from "@workspace/api-zod";
// import { requireAuth, type AuthRequest } from "../lib/auth";
// import { callImageModel, callFeatureModel } from "../lib/models";

// const router: IRouter = Router();
// const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// router.post("/detect/image", requireAuth, upload.single("image"), async (req: AuthRequest, res): Promise<void> => {
//   if (!req.file) {
//     res.status(400).json({ error: "No image provided" });
//     return;
//   }

//   const palmVariety = typeof req.body.palmVariety === "string" ? req.body.palmVariety : undefined;
//   const result = await callImageModel(req.file.buffer, req.file.mimetype, palmVariety);

//   const [record] = await db.insert(detectionsTable).values({
//     userId: req.userId!,
//     detectionType: "image",
//     detectedDisease: result.detectedDisease,
//     confidence: result.confidence.toString(),
//     urgencyLevel: result.urgencyLevel,
//     palmVariety: palmVariety ?? null,
//     imageUrl: null,
//     recommendations: result.recommendations,
//     treatmentSteps: result.treatmentSteps,
//   }).returning();

//   res.json(DetectByImageResponse.parse({
//     detectedDisease: result.detectedDisease,
//     confidence: result.confidence,
//     urgencyLevel: result.urgencyLevel,
//     recommendations: result.recommendations,
//     treatmentSteps: result.treatmentSteps,
//     imageUrl: null,
//     recordId: record.id,
//   }));
// });

// router.post("/detect/features", requireAuth, async (req: AuthRequest, res): Promise<void> => {
//   const parsed = DetectByFeaturesBody.safeParse(req.body);
//   if (!parsed.success) {
//     res.status(400).json({ error: parsed.error.message });
//     return;
//   }

//   const data = parsed.data;
//   const result = await callFeatureModel({
//     palmVariety: data.palmVariety,
//     age: data.age,
//     height: data.height,
//     trunk_diam: data.trunkDiam,
//     moisture: data.moisture,
//     salinity: data.salinity,
//     ph: data.ph,
//     fronds_count: data.frondsCount,
//     leaf_color: data.leafColor,
//     irrigation_uniformity: data.irrigationUniformity,
//     root_zone_variance: data.rootZoneVariance,
//     canopy_temp_delta: data.canopyTempDelta,
//     irrigation_vol_lh: data.irrigationVolLH,
//     frond_health_ratio: data.frondHealthRatio,
//     phenological_stage: data.phenologicalStage,
//   });

//   const [record] = await db.insert(detectionsTable).values({
//     userId: req.userId!,
//     detectionType: "features",
//     detectedDisease: result.detectedDisease,
//     confidence: result.confidence.toString(),
//     urgencyLevel: result.urgencyLevel,
//     palmVariety: data.palmVariety,
//     imageUrl: null,
//     recommendations: result.recommendations,
//     treatmentSteps: result.treatmentSteps,
//   }).returning();

//   res.json(DetectByFeaturesResponse.parse({
//     detectedDisease: result.detectedDisease,
//     confidence: result.confidence,
//     urgencyLevel: result.urgencyLevel,
//     recommendations: result.recommendations,
//     treatmentSteps: result.treatmentSteps,
//     imageUrl: null,
//     recordId: record.id,
//   }));
// });

// export default router;
