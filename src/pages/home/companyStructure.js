import React, {useState, useEffect, useRef} from "react";
import OrgChart from "./components/orgType/orgChart/myChart";
import OrganizationService from "../../services/api/organization";

export default function ExcelFileInputComponent() {
    const [nodesList, setNodesList] = useState([]);
    const [data, setData] = useState([]);

    useEffect(() => {

        const temp = [{ id: 1, "Employee Name": "Denny Curtis", Title: "CEO", Photo: "https://cdn.balkan.app/shared/2.jpg" },
            { id: 2, pid: 1, "Employee Name": "Ashley Barnett", Title: "Sales Manager", Photo: "https://cdn.balkan.app/shared/3.jpg" },
            { id: 3, pid: 1, "Employee Name": "Caden Ellison", Title: "Dev Manager", Photo: "https://cdn.balkan.app/shared/4.jpg" },
            { id: 4, pid: 2, "Employee Name": "Elliot Patel", Title: "Sales", Photo: "https://cdn.balkan.app/shared/5.jpg" },
            { id: 5, pid: 2, "Employee Name": "Lynn Hussain", Title: "Sales", Photo: "https://cdn.balkan.app/shared/6.jpg" },
            { id: 6, pid: 3, "Employee Name": "Tanner May", Title: "Developer", Photo: "https://cdn.balkan.app/shared/7.jpg" },
            { id: 7, pid: 3, "Employee Name": "Fran Parsons", Title: "Developer", Photo: "https://cdn.balkan.app/shared/8.jpg" }]
        // for (let i = 8 ; i< 600; i++){
        //
        //     temp.push({ id: i, pid: 1, "Employee Name": "Ashley Barnett", Title: "Sales Manager", Photo: "https://cdn.balkan.app/shared/3.jpg" },)
        // }
        setNodesList(temp);

        getData();

    }, []);

    const getData = async () => {
        const data = await OrganizationService.getCompanyStructure();
        console.log("Res data: ", data.data);
    }

    return (
        <React.Fragment>
            <div className="card">
                <div className="card-header">
                    <span>Байгууллагын бүтэц</span>
                </div>
                {nodesList.length &&
                    <div>
                        <OrgChart nodes={nodesList}/>
                    </div>
                }

            </div>
        </React.Fragment>
    )
}