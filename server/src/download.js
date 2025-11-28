import {Client}from 'minio';
// import fs from 'fs/promises';

// Configuration depuis ton .env
const minioClient = new Client({
  endPoint: process.env.MINIO_ENDPOINT || 'localhost',
  port: parseInt(process.env.MINIO_PORT) || 9000,
  useSSL: false,
  accessKey: process.env.MINIO_ACCESS_KEY,
  secretKey: process.env.MINIO_SECRET_KEY,
});

const bucketName = process.env.MINIO_BUCKET || 'ebooks';
// If you want a specific file, change this to the exact filename stored in the bucket.
// If left blank, the script will list objects and exit.
const objectName = process.env.MINIO_OBJECT || 'Success_Glenn_Bland.pdf'; // override with env var for testing
const downloadPath = './downloaded-monfichier.pdf';

async function downloadFile() {
  try {
    console.log('Preflight: checking bucket and object...');

    // verify bucket exists
    const bucketExists = await minioClient.bucketExists(bucketName);
    if (!bucketExists) {
      console.error(`❌ Bucket not found: ${bucketName}`);
      // list top-level items to help debugging
      try {
        console.log('Listing buckets to help debug:');
        await new Promise((resolve, reject) => {
          const stream = minioClient.listBuckets();
          stream.on('data', (b) => console.log('-', b.name));
          stream.on('error', reject);
          stream.on('end', resolve);
        });
      } catch (_) { /* ignore */ }
      return;
    }

    // If the object is empty string -> list objects only and exit
    if (!objectName) {
      console.log('No object name specified. Listing objects in bucket:', bucketName);
      // list up to 100 objects (non recursive)
      const objectsStream = minioClient.listObjects(bucketName, '', true);
      objectsStream.on('data', (obj) => console.log('-', obj.name));
      objectsStream.on('error', (e) => console.error('List error:', e));
      objectsStream.on('end', () => console.log('Finished listing objects'));
      return;
    }

    // Check object exists
    try {
      await minioClient.statObject(bucketName, objectName);
    } catch (err) {
      console.error(`❌ Object not found in bucket: ${objectName}`);
      console.log('Listing objects to help you pick a correct name:');
      const objectsStream = minioClient.listObjects(bucketName, '', true);
      objectsStream.on('data', (obj) => console.log('-', obj.name));
      objectsStream.on('error', (e) => console.error('List error:', e));
      objectsStream.on('end', () => console.log('Finished listing objects'));
      return;
    }

    // download now that we verified it exists
    await new Promise((resolve, reject) => {
      minioClient.fGetObject(bucketName, objectName, downloadPath, (err) => {
        if (err) return reject(err);
        resolve();
      });
    });

    console.log(`✅ Fichier téléchargé avec succès dans ${downloadPath}`);
  } catch (err) {
    console.error('❌ Erreur lors du download:', err);
  }
}

downloadFile();
