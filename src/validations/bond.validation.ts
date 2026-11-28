import { z } from "zod";

export interface CreateBondErrorMessages {
  offerRequired?: string;
  wantRequired?: string;
  offerMaxLength?: string;
  wantMaxLength?: string;
  descriptionMinLength?: string;
  descriptionMaxLength?: string;
  radiusMin?: string;
}

export const getCreateBondSchema = (messages?: CreateBondErrorMessages) =>
  z.object({
    offer: z
      .string()
      .trim()
      .min(1, { error: messages?.offerRequired ?? "Tell people what you can give" })
      .max(120, { error: messages?.offerMaxLength ?? "Keep the offer under 120 characters" }),
    want: z
      .string()
      .trim()
      .min(1, { error: messages?.wantRequired ?? "Tell people what you are looking for" })
      .max(120, { error: messages?.wantMaxLength ?? "Keep the want under 120 characters" }),
    description: z
      .string()
      .trim()
      .min(10, { error: messages?.descriptionMinLength ?? "Add a little more detail (10+ characters)" })
      .max(300, { error: messages?.descriptionMaxLength ?? "Keep it under 300 characters" }),
    modality: z.enum(["physical", "online"]),
    radiusKm: z
      .number()
      .min(1, { error: messages?.radiusMin ?? "Radius must be at least 1 km" })
      .max(20000, { error: "Radius must be under 20,000 km" }),
  });

export const createBondSchema = getCreateBondSchema();

export type CreateBondValues = z.infer<typeof createBondSchema>;

export const proposeBondSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: "Give this bond a name" })
    .max(60, { error: "Keep the name under 60 characters" }),
});

export type ProposeBondValues = z.infer<typeof proposeBondSchema>;

/** Mirrors backend addRatingValidation (bondRating.validation.ts:3-15). */
export const ratingSchema = z.object({
  userId: z.string().min(1, { error: "Who are you rating?" }),
  bondLink: z.string().min(1, { error: "Missing bond link" }),
  rating: z
    .number()
    .int({ error: "Use whole stars only" })
    .min(1, { error: "Pick at least one star" })
    .max(5, { error: "Five stars is the maximum" }),
  comment: z.string().trim().max(500, { error: "Keep it under 500 characters" }).optional(),
});

export type RatingValues = z.infer<typeof ratingSchema>;
