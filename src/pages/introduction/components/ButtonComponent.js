import React from 'react';

export default function Button({innerText, styles, onClick}) {

    return (
        <button className = {`intro-button ${styles}`} onClick={onClick}>
            {innerText}
        </button>
    )
}