import { Asset } from "expo-asset";
import * as FileSystem from "expo-file-system/legacy";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Alert } from "react-native";

type AckPdfProps = {
  registrationId: string;
  applicantName: string;
  relationName: string;
  applicantType: string;
  applicantCategory: string;
  caste: string;
  componentType: string;
  component: string;
  mobileNumber: string;
  address: string;
  subComponent: string;
  cropItem: string;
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
 
export const generateAcknowledgementPDF = async (props: AckPdfProps) => {
  const clean = (val: string) => val ? String(val).replace(/["<>]/g, "") : "N/A";
  const headerImage = await getBase64Image();
  const html = `
  <html>
    <head>
      <meta charset="UTF-8" />
      <style>
        body {
          font-family: Arial, Helvetica, sans-serif;
          margin: 0;
          padding: 0;
          color: #000;
        }
        .title {
          text-align: center;
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 6px;
        }

        .subtitle {
          text-align: center;
          font-size: 14px;
          margin-bottom: 20px;
        }

        .section-title {
          font-size: 15px;
          font-weight: bold;
          margin-top: 20px;
          margin-bottom: 8px;
          border-bottom: 1px solid #333;
          padding-bottom: 4px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 8px;
        }

        td {
          border: 1px solid #444;
          padding: 8px;
          font-size: 13px;
        }

        td.label {
          width: 35%;
          font-weight: bold;
          background-color: #f2f2f2;
        }

        .footer {
          margin-top: 32px;
          font-size: 12px;
          text-align: center;
          color: #444;
        }

        .note {
          margin-top: 16px;
          font-size: 12px;
          background-color: #f9f9f9;
          padding: 10px;
          border: 1px dashed #666;
        }
      </style>
    </head>

    <body>
      <div style="width: 100%; text-align:center; margin-top: 30px">
        <img 
        src="${headerImage}" 
        style="width:100%; height:130px; object-fit:contain; display:block;" 
        />
      </div>
      <div style="padding:40px; width:100%; box-sizing:border-box;">
        <div class="title">
          Application Acknowledgement For Registration and Scheme Filing
        </div>
        <div class="subtitle">
          State : Haryana
        </div>

        <div class="section-title">Applicant Details</div>
        <table>
          <tr>
            <td class="label">Registration ID</td>
            <td>${clean(props.registrationId)}</td>
          </tr>
          <tr>
            <td class="label">Applicant Name</td>
            <td>${clean(props.applicantName)}</td>
          </tr>
          <tr>
            <td class="label">Relation Name</td>
            <td>S/O - ${clean(props.relationName)}</td>
          </tr>
          <tr>
            <td class="label">Applicant Type</td>
            <td>${clean(props.applicantType)}</td>
          </tr>
          <tr>
            <td class="label">Applicant Category</td>
            <td>${clean(props.applicantCategory)}</td>
          </tr>
        </table>

        <div class="section-title">Scheme Details</div>
        <table>
          <tr>
            <td class="label">Component Type</td>
            <td>${clean(props.componentType)}</td>
          </tr>
          <tr>
            <td class="label">Component</td>
            <td>${clean(props.component)}</td>
          </tr>
          <tr>
            <td class="label">Sub Component</td>
            <td>${clean(props.subComponent)}</td>
          </tr>
          <tr>
            <td class="label">Crop / Item</td>
            <td>${clean(props.cropItem)}</td>
          </tr>
          <tr>
            <td class="label">Land Area</td>
            <td>${clean(props.landArea)}</td>
          </tr>
          <tr>
            <td class="label">Survey Number</td>
            <td>${clean(props.surveyNo)}</td>
          </tr>
        </table>

        <div class="note">
          Please retain this acknowledgement for future reference.
          This acknowledgement does not guarantee sanction of subsidy.
        </div>

        <div class="footer">
          Generated on ${clean(props.generatedOn)} <br />
          This is a system-generated acknowledgement and does not require a signature.
        </div>
      </div>
    </body>
  </html>
  `;

  try {
    const file = await Print.printToFileAsync({
      html,
      base64: false,
    });

    // FIX: Verify the file was actually created before sharing
    const fileInfo = await FileSystem.getInfoAsync(file.uri);

    if (!fileInfo.exists) {
      throw new Error("PDF file was not generated.");
    }

    if (await Sharing.isAvailableAsync()) {
      // FIX: Specify mimeType to help Android find the right app
      await Sharing.shareAsync(file.uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Download Acknowledgement',
        UTI: 'com.adobe.pdf',
      });
    } else {
      Alert.alert("Sharing not available", "Your device does not support file sharing.");
    }
  } catch (error) {
    console.error("PDF Error:", error);
    Alert.alert("Error", "Failed to generate or share the PDF.");
  }
};