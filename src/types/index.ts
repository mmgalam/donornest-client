export type Role = "admin" | "donor" | "volunteer";
export type Status = "active" | "blocked";

export type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

export type DonationRequest = {
  _id: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: DonationStatus;
  donorName: string | null;
  donorEmail: string | null;
  createdAt: string;
};

export type PublicDonation = Pick<
  DonationRequest,
  | "_id"
  | "recipientName"
  | "recipientDistrict"
  | "recipientUpazila"
  | "hospitalName"
  | "bloodGroup"
  | "donationDate"
  | "donationTime"
>;
