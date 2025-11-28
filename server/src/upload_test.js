import { Client } from 'minio';
import fs from 'fs';

const client = new Client({
  endPoint: process.env.MINIO_ENDPOINT || 'localhost',
  port: parseInt(process.env.MINIO_PORT || '9000', 10),
  useSSL: process.env.MINIO_USE_SSL === 'true',
  accessKey: process.env.MINIO_ACCESS_KEY,
  secretKey: process.env.MINIO_SECRET_KEY,
});

const bucketName = process.env.MINIO_BUCKET || 'ebooks';
const objectName = process.env.MINIO_OBJECT || 'demo-test-file.txt';
const content = process.env.TEST_CONTENT || 'Hello from upload_test.js - ' + new Date().toISOString();

async function upload() {
  try {
    // ensure bucket exists
    const exists = await client.bucketExists(bucketName);
    if (!exists) {
      console.log('Bucket does not exist; creating', bucketName);
      await client.makeBucket(bucketName);
    }

    // write a temp file and upload
    const tmpPath = `/tmp/${objectName}`;
    fs.writeFileSync(tmpPath, content, 'utf8');

    await client.fPutObject(bucketName, objectName, tmpPath);
    console.log('✅ Uploaded', objectName, 'into bucket', bucketName);

    // cleanup
    try { fs.unlinkSync(tmpPath); } catch (_) {}
  } catch (err) {
    console.error('❌ Upload failed:', err);
    process.exitCode = 1;
  }
}

upload();
