
import "server-only";

import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";

const PUBLIC_BUCKET_NAME = "images";
const PRIVATE_BUCKET_NAME = "private-documents";

export const storage = new Files({
  adapter: neon({
    bucket: PUBLIC_BUCKET_NAME,
  }),
});

export const privateStorage = new Files({
  adapter: neon({
    bucket: PRIVATE_BUCKET_NAME,
  }),
});

// Existing public car and inspection image functions.
// Keep these unchanged in behavior.
export async function uploadCarImage(key: string, file: File) {
  return storage.upload(key, file, {
    contentType: file.type,
  });
}

export async function deleteStoredImage(key: string) {
  return storage.delete(key);
}

export function getPublicCarImageUrl(key: string) {
  const endpoint = process.env.AWS_ENDPOINT_URL_S3;

  if (!endpoint) {
    throw new Error("Neon Object Storage endpoint is missing.");
  }

  const baseUrl = endpoint.endsWith("/")
    ? endpoint
    : `${endpoint}/`;

  const encodedKey = key
    .split("/")
    .map(encodeURIComponent)
    .join("/");

  return new URL(
    `${PUBLIC_BUCKET_NAME}/${encodedKey}`,
    baseUrl
  ).toString();
}

// Private customer and booking documents.
export async function uploadPrivateDocument(
  key: string,
  file: File
) {
  return privateStorage.upload(key, file, {
    contentType: file.type,
  });
}

export async function deletePrivateDocument(key: string) {
  return privateStorage.delete(key);
}

// Generate a temporary URL for authorized document viewing.
export async function getPrivateDocumentUrl(key: string) {
  return privateStorage.url(key, {
    expiresIn: 300,
  });
}
