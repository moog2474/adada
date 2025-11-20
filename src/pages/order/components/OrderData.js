import React, { Fragment, useEffect } from 'react';

// Devextreme
import DataGrid, { SearchPanel, Column, Button as Btn, Editing } from 'devextreme-react/data-grid';
import notify from "devextreme/ui/notify";
// Static
import styles from '../static/OrderData.module.css';

// Font awesome
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// Service
import lawServices from "../../../services/api/law";

// component
import SkeletonLoading from "../../../components/SkeletonLoading/SkeletonLoading";
import { PlusButton } from "../../../components/Buttons";
import LoadPanelComponent from "../../budget/components/loadPanel";

const actionFormat = { type: 'fixedPoint', precision: 0 };

export default function OrderData(props) {

    useEffect(() => {
        const res = services();
    }, []);

    // run all services (lawServices)
    const services = async () => {
        await props.getAllOrderLaws();
        await props.getDocTypes();
        props.setIsLoading(false);
    }

    // make file button invisible
    const noFileInvisible = (e) => {
        return !(e.row.data.document_name === null || e.row.data.document_name === '');
    }

    // make link icon invisible
    const noLinkInvisible = (e) => {
        return !(e.row.data.legal_url === '');
    }

    // send to the appropriate link
    const goToLink = (e) => {
        const link = e.row.data.legal_url;
        window.open(link, "_blank");
    }

    // download the file
    const downloadFile = async (e) => {
        const name = e.row.data.document_name;
        if (name === undefined || name === null) {
            return notify("Файл байхгүй байна!", "warning", 3000);
        }
        fetch(window.location.origin + '/law/file/' + name, {
            method: 'GET',
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        })
            .then((response) => response.blob()) // .blob();
            .then((blob) => {
                // Create blob link to download
                const url = window.URL.createObjectURL(
                    new Blob([blob]),
                );
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute(
                    'download',
                    name,
                );

                // Append to html link element page
                document.body.appendChild(link);

                // Start download
                link.click();

                // Clean up and remove the link
                link.parentNode.removeChild(link);
                return notify("Амжилттай татлаа!", "success", 3000);
            });
    }

    // who can even see the delete button
    const allowDeleting = (e) => {
        return (e.row.data.created_by === props.user.id);
    } // .23 27 mill

    // delete the row
    const deleteLaw = async (e) => {
        props.setIsLoading(true);
        const law = e.row.data;
        // console.log(law, '----> law')
        try {
            const res = await lawServices.deleteLaw(law);
            props.setIsLoading(false);
            await props.getAllOrderLaws();
            if (res.code === 200) {
                return notify(res.message, "success", 3000);
            }
            else if (res.code === 404) {
                return notify("Хууль олдсонгүй", "warning", 3000);
            } else {
                return notify(res.message, "warning", 3000);
            }
        } catch (e) {
            console.log(e);
            props.setIsLoading(false);
            return notify("Хуулийг устгахад алдаа гарлаа!", "warning", 3000);
        }
    };

    return (
        <Fragment>
            <LoadPanelComponent position={{ of: "#mainLayout" }} visible={props.isLoading} />

            <div id="order-data-big-container" className={styles.bigContainer}>
                <SkeletonLoading
                    positionId={`order-data-big-container`}
                    isVisible={props.isLoading}
                />
                <div className={styles.container}>
                    <PlusButton
                        onClick={props.changeVisible}
                        Class={`${styles.addLawButton} ${props.isLoading && styles.buttonDiss}`}
                    />
                    <DataGrid
                        keyExpr='law_no'
                        className={styles.grid}
                        dataSource={props.laws}
                        showBorders={false}
                        hoverStateEnabled={false}
                        rowAlternationEnabled={true}
                        onRowInserted={props.onRowInserted}
                        noDataText='Дата байхгүй байна.'
                    >
                        <Editing
                            mode="row"
                            useIcons={true}
                            allowUpdating={true}
                            allowDeleting={allowDeleting} />

                        <SearchPanel searchVisibleColumnsOnly={true} visible={true} highlightCaseSensitive={true} highlightSearchText={true} width={200} />

                        <Column dataField="law_no" caption="Дугаар" width={100} style={{ paddingLeft: '20px' }} />

                        <Column dataField="law_name" caption="Товч утга" className={styles.lawName} />

                        <Column dataField="submitted_date" caption="Огноо" width={120} />

                        <Column dataField="law_doc_type" caption="Төрөл" width={80} />

                        <Column alignment="center" dataField="legal_url" caption="Үйлдэл" type="buttons" width={105} format={actionFormat}>
                            <Btn onClick={goToLink} visible={noLinkInvisible}>
                                <FontAwesomeIcon icon="link" className={`${styles.download}`} />
                            </Btn>
                            <Btn onClick={downloadFile} visible={noFileInvisible}>
                                <FontAwesomeIcon icon="file-download" className={styles.download} />
                            </Btn>
                            <Btn name="delete" onClick={deleteLaw}>
                                <FontAwesomeIcon icon="trash" className={styles.download} />
                            </Btn>
                        </Column>
                    </DataGrid>
                </div>
            </div>
        </Fragment>
    )
};