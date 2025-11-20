import { useEffect, useState } from 'react';
import '../css/topHeaderComponent.css';
import { Tooltip } from "devextreme-react/tooltip";
import PhoneIcon from "../../../assets/imgs/phone-2.png";
import WebIcon from "../../../assets/imgs/web-2.png";
import EmailIcon from "../../../assets/imgs/email-2.png";
import FbIcon from "../../../assets/imgs/fb-icon.png";
import AddressIcon from "../../../assets/imgs/address-icon.png";
import ShilenDansIcon from "../../../assets/imgs/shilendans-icon.png";
import TenderIcon from "../../../assets/imgs/tender-icon.png";
import OrganizationService from "../../../services/api/organization";

export default function Introduction({ data, urlServer, fileNameData, orgId }) {
  const [infos, setInfos] = useState([]);

  useEffect(() => {
    getHeaderData(orgId);
  }, [orgId]);

  let imgs = {
    telephone: PhoneIcon,
    domain_name: WebIcon,
    website: WebIcon,
    email: EmailIcon,
    facebook: FbIcon,
    shilendans: ShilenDansIcon,
    tender: TenderIcon,
    address: AddressIcon
  }

  const getHeaderData = async (orgId) => {
    try {
      let result = await OrganizationService.getOrgContact(orgId);
      setInfos(result.data);
    } catch (e) {
      console.error(e);
    }
  }

  const bannerStyle = {
    color: "transparent",
    textIndent: "-100vw",
    width: "100%",
    height: "100%",
    top: 0,
    left: 0,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    objectFit: 'cover',
  }
  return (
    <div style={{ display: "flex", justifyContent: "end", alignItems: "center", width: "100%", height: "100%", position: "relative" }}>
      {
        (urlServer && fileNameData && fileNameData.banner_file_name !== null)
          ?
          <img
            src={urlServer + '/api/file/documents/' + fileNameData.banner_file_name}
            alt={fileNameData.banner_file_name}
            style={bannerStyle} />
          :
          <img src={require('../../../assets/imgs/header-banner.webp')} style={bannerStyle} alt='' />
      }
      {
        !(urlServer && fileNameData && fileNameData.banner_file_name)
          ?
          <div className='opengov-title' style={{ fontSize: 28, color: "rgb(6, 37, 83)" }}>
            <span>OPEN</span>
            <b>GOV</b>
          </div>
          :
          null
      }
      <div className='align-self-left topHeaderContacts'>
        {Object.keys(imgs).map((key, index) => {
          const info = infos.find((item) => item.name === key);
          if (!info) return null;

          return (
            <div className=''>
              <Tooltip
                target={`#${key}`}
                position="bottom"
                showEvent="mouseenter"
                hideEvent="mouseleave"
              >
                <div style={{ padding: 5 }} dangerouslySetInnerHTML={{ __html: `<span style="text-transform: capitalize;">${info.description}:</span> ${info.value}` }}></div>
              </Tooltip>
              <div className="ab-button">
                <a href={info.value} id={key}>
                  <img alt={key} style={{ padding: 8, maxWidth: "100%", maxHeight: "100%" }} src={imgs[key]} />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  )
}
