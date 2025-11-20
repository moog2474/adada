import React, { useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';
import "./OGPopup.css";

const OGPopup = (props) => {
    const modalRef = useRef(null);

    useEffect(() => {
        if (props.isOpen) {
            openModal();
        } else {
            closeModal();
        }
    }, [props.isOpen]);

    const handleBackgroundClick = (e) => {
        if (e.target.className === 'modal') {
            closeModal();
        }
    };

    const openModal = () => {
        modalRef.current = document.createElement('div');
        document.body.appendChild(modalRef.current);
        ReactDOM.render(ReactDOM.createPortal(<div className="modal" onClick={handleBackgroundClick}>
            <div className="modal-content" style={{width: props.width || 800, height: props.height || '80vh'}}>
                {(props.title || props.icon) && <div className="modal-header" style={{backgroundColor: props.titleBackground}}>
                    {props.icon && <img src={props.icon} alt="Chatbot Avatar" className="chatbot-avatar" />}
                    <h3 style={{color: props.titleColor}}>{props.title}</h3>
                    <span className="close" onClick={closeModal}>&times;</span>
                </div>}
                <div className="modal-body">
                    {props.children}
                </div>
                {!props.noFooter && <div className="modal-footer">
                    <button onClick={closeModal}>Зөвшөөрөх</button>
                    <button onClick={closeModal}>Татгалзах</button>
                    <button onClick={closeModal}>Хаах</button>
                </div>}
            </div>
        </div>, document.body), modalRef.current);
    }

    const closeModal = () => {
        props.closeModal();
        if (modalRef.current) {
            ReactDOM.unmountComponentAtNode(modalRef.current);
            document.body.removeChild(modalRef.current);
            modalRef.current = null;
        }
    };

    return <div/>;
}

export default OGPopup;
