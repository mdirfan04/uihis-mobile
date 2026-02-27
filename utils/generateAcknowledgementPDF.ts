import { Asset } from "expo-asset";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";

export type AcknowledgementPDFData = {
    registrationId: string;
    applicantName: string;
    relationName: string;
    applicantType: string;
    applicantCategory: string;
    caste: string;
    mobileNumber: string;
    address: string;
    landArea: string;
    surveyNo: string;
    generatedOn: string;
};

const getBase64Image = async () => {
    const asset = Asset.fromModule(require("../assets/images/header-banner.jpg"));
    await asset.downloadAsync();

    const base64 = await FileSystem.readAsStringAsync(asset.localUri!, {
        encoding: FileSystem.EncodingType.Base64,
    });

    return `data:image/png;base64,${base64}`;
};

export const generateAcknowledgementPDF = async (
    data: AcknowledgementPDFData
) => {
    const headerImage = await getBase64Image();
    const html = `
    <html>
      <head>
        <meta charset="UTF-8" />
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 30px;
            color: #333;
          }
          .container {
            max-width: 700px;
            margin: auto;
            border: 2px solid #2563eb;
            padding: 25px;
            border-radius: 10px;
          }
          h2 {
            text-align: center;
            color: #2563eb;
            margin-bottom: 20px;
          }
          .row {
            display: flex;
            justify-content: space-between;
            border-bottom: 1px solid #ddd;
            padding: 8px 0;
            font-size: 14px;
          }
          .label {
            font-weight: bold;
            color: #1f2937;
            width: 45%;
          }
          .value {
            text-align: right;
            width: 50%;
          }
          .footer {
            margin-top: 25px;
            font-size: 12px;
            text-align: center;
            color: #777;
          }
        </style>
      </head>
      <body>
        <div class="container">
            <div style="width: 100%; text-align:center; margin-top: 30px; margin-bottom: 20px;">
                <img 
                    src="${headerImage}" 
                    style="width:100%; height:130px; object-fit:contain; display:block;" 
                />
            </div>
          <h2>Application Acknowledgement</h2>

          <div class="row">
            <div class="label">Registration Number</div>
            <div class="value">${data.registrationId}</div>
          </div>

          <div class="row">
            <div class="label">Applicant Name</div>
            <div class="value">${data.applicantName}</div>
          </div>

          <div class="row">
            <div class="label">Relation</div>
            <div class="value">${data.relationName}</div>
          </div>

          <div class="row">
            <div class="label">Applicant Type</div>
            <div class="value">${data.applicantType}</div>
          </div>

          <div class="row">
            <div class="label">Category</div>
            <div class="value">${data.applicantCategory}</div>
          </div>

          <div class="row">
            <div class="label">Caste</div>
            <div class="value">${data.caste}</div>
          </div>

          <div class="row">
            <div class="label">Mobile Number</div>
            <div class="value">${data.mobileNumber}</div>
          </div>

          <div class="row">
            <div class="label">Address</div>
            <div class="value">${data.address}</div>
          </div>

          <div class="row">
            <div class="label">Land Area</div>
            <div class="value">${data.landArea}</div>
          </div>

          <div class="row">
            <div class="label">Survey Number</div>
            <div class="value">${data.surveyNo}</div>
          </div>

          <div class="footer">
            Generated on: ${data.generatedOn}
          </div>
        </div>
      </body>
    </html>
  `;

    const { uri } = await Print.printToFileAsync({ html });

    if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
    }

    return uri;
};