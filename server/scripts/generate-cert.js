import forge from 'node-forge';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const certDir = path.join(__dirname, '../cert');
const keyPath = path.join(certDir, 'key.pem');
const certPath = path.join(certDir, 'cert.pem');

// Create cert directory if it doesn't exist
if (!fs.existsSync(certDir)) {
    fs.mkdirSync(certDir, { recursive: true });
    console.log('Created cert/ directory\n');
}

// Check if certificates already exist
if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
    console.log('Certificates already exist!');
    console.log(`   Key:  ${keyPath}`);
    console.log(`   Cert: ${certPath}\n`);

    console.log('To regenerate, delete the existing files and run this script again.\n');
    process.exit(0);
}

try {
    console.log('Generating private key (2048-bit RSA)...');

    // Generate a key pair
    const keys = forge.pki.rsa.generateKeyPair(2048);
    console.log('Key pair generated');

    console.log('Creating certificate...');

    // Create a certificate
    const cert = forge.pki.createCertificate();
    cert.publicKey = keys.publicKey;
    cert.serialNumber = '01' + Math.floor(Math.random() * 100000000);

    // Set validity period (1 year)
    cert.validity.notBefore = new Date();
    cert.validity.notAfter = new Date();
    cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + 1);

    // Set certificate attributes
    const attrs = [
        { name: 'commonName', value: 'localhost' },
        { name: 'countryName', value: 'VN' },
        { shortName: 'ST', value: 'HoChiMinh' },
        { name: 'localityName', value: 'HoChiMinh' },
        { name: 'organizationName', value: 'BoardGamePlatform' },
        { shortName: 'OU', value: 'Development' }
    ];

    cert.setSubject(attrs);
    cert.setIssuer(attrs);

    // Set extensions
    cert.setExtensions([
        {
            name: 'basicConstraints',
            cA: true
        },
        {
            name: 'keyUsage',
            keyCertSign: true,
            digitalSignature: true,
            nonRepudiation: true,
            keyEncipherment: true,
            dataEncipherment: true
        },
        {
            name: 'extKeyUsage',
            serverAuth: true,
            clientAuth: true
        },
        {
            name: 'subjectAltName',
            altNames: [
                {
                    type: 2, // DNS
                    value: 'localhost'
                },
                {
                    type: 7, // IP
                    ip: '127.0.0.1'
                }
            ]
        }
    ]);

    // Self-sign certificate
    cert.sign(keys.privateKey, forge.md.sha256.create());
    console.log('Certificate signed');

    // Convert to PEM format
    const pemPrivateKey = forge.pki.privateKeyToPem(keys.privateKey);
    const pemCertificate = forge.pki.certificateToPem(cert);

    // Write private key
    fs.writeFileSync(keyPath, pemPrivateKey, 'utf8');
    console.log('Private key written');

    // Write certificate
    fs.writeFileSync(certPath, pemCertificate, 'utf8');
    console.log('Certificate written\n');

    console.log('SSL Certificates created successfully!\n');
    console.log('Location:');
    console.log(`   Key:  ${keyPath}`);
    console.log(`   Cert: ${certPath}\n`);

} catch (error) {
    console.error('Failed to generate certificates:', error.message);
    console.log(error);
    process.exit(1);
}
