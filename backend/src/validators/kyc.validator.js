import { z } from "zod";

const kycDocumentTypeSchema = z.enum([
  "AADHAAR",
  "PAN",
  "PASSPORT",
  "DRIVING_LICENSE",
  "VOTER_ID",
  "OTHER",
]);

/*
|--------------------------------------------------------------------------
| CREATE KYC
|--------------------------------------------------------------------------
*/

export const createKycSchema = z
  .object({
    legalName: z
      .string()
      .trim()
      .min(2, "Legal name must contain at least 2 characters")
      .max(150, "Legal name is too long"),

    dateOfBirth: z
      .string()
      .datetime({
        offset: true,
      })
      .optional(),

    documentType: kycDocumentTypeSchema,

    documentNumber: z
      .string()
      .trim()
      .min(3, "Document number is required")
      .max(100, "Document number is too long"),

    documentFrontKey: z
      .string()
      .trim()
      .min(1, "Document front reference is required"),

    documentBackKey: z
      .string()
      .trim()
      .min(1, "Document back reference is required")
      .optional(),

    selfieKey: z
      .string()
      .trim()
      .min(1, "Selfie reference is required"),
  })
  .strict();

/*
|--------------------------------------------------------------------------
| UPDATE KYC
|--------------------------------------------------------------------------
*/

export const updateKycSchema = z
  .object({
    legalName: z
      .string()
      .trim()
      .min(2, "Legal name must contain at least 2 characters")
      .max(150, "Legal name is too long")
      .optional(),

    dateOfBirth: z
      .string()
      .datetime({
        offset: true,
      })
      .optional(),

    documentType: kycDocumentTypeSchema.optional(),

    documentNumber: z
      .string()
      .trim()
      .min(3, "Document number is required")
      .max(100, "Document number is too long")
      .optional(),

    documentFrontKey: z
      .string()
      .trim()
      .min(1, "Document front reference is required")
      .optional(),

    documentBackKey: z
      .string()
      .trim()
      .min(1, "Document back reference is required")
      .optional(),

    selfieKey: z
      .string()
      .trim()
      .min(1, "Selfie reference is required")
      .optional(),
  })
  .strict();