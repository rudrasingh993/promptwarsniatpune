import { Firestore } from "@google-cloud/firestore";

let firestoreInstance: Firestore | null = null;

export function getGoogleCloudRegion(): string {
  return process.env.GOOGLE_CLOUD_REGION?.trim() || "asia-south1";
}

export function getFirestoreCollectionName(): string {
  return (
    process.env.GOOGLE_CLOUD_FIRESTORE_COLLECTION?.trim() ||
    "privacyshield_audit_metadata"
  );
}

export function isGoogleCloudFirestoreConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLOUD_PROJECT?.trim());
}

export function getFirestoreClient(): Firestore {
  const projectId = process.env.GOOGLE_CLOUD_PROJECT?.trim();
  if (!projectId) {
    throw new Error("GOOGLE_CLOUD_NOT_CONFIGURED");
  }

  if (!firestoreInstance) {
    firestoreInstance = new Firestore({
      projectId,
      ignoreUndefinedProperties: true,
    });
  }

  return firestoreInstance;
}
