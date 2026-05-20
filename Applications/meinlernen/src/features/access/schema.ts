import { z } from "zod";

export const authorizedChildProfileInputSchema = z.object({
  childProfileId: z.string().min(1).optional(),
});

export type AuthorizedChildProfileInput = z.infer<typeof authorizedChildProfileInputSchema>;

export const accessDenialReasonSchema = z.enum(["anonymous_parent", "not_found_or_not_owned"]);
export type AccessDenialReason = z.infer<typeof accessDenialReasonSchema>;

export type AuthorizedChildProfile = {
  id: string;
  parentId: string;
  nickname: string;
  grade: number;
  interests: string;
};

export type AuthorizedChildProfileResult =
  | {
      status: "authorized";
      childProfile: AuthorizedChildProfile;
      reason?: never;
    }
  | {
      status: "denied";
      childProfile: null;
      reason: AccessDenialReason;
    };
