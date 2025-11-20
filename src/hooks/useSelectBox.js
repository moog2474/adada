import {useState} from "react";

// component
import DataSource from "devextreme/data/data_source";
import notify from "devextreme/ui/notify";

// services
import OrganizationService from "../services/api/organization";

const useSelectBox = () => {
    const [allData, setAllData] = useState([]);

    const allDataSource = new DataSource({
        store: {
            data: allData,
            type: 'array',
            key: 'id',
        }
    });

    const getAllData = async (obj) => {
        try {
            // console.log(obj.type, obj.value, '---> obj');
            const res = await OrganizationService.getAllOrganizationInfo(obj.type, obj.value);
            setAllData(res.data);
        } catch (e) {
            console.log(e);
            return notify("Алдаа гарлаа", "warning", 3000);
        }
    };
    return {
        allDataSource,
        getAllData,
    }

};

export default useSelectBox;