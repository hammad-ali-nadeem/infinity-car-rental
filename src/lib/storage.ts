
import "server-only";

import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";

const BUCKET_NAME = "images";

export const storage = new Files({
  adapter: neon({
    bucket: BUCKET_NAME,
  }),
});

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
    `${BUCKET_NAME}/${encodedKey}`,
    baseUrl
  ).toString();
}
