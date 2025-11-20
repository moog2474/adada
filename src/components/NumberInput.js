const NumberInput = (props) => {
    return (
        <input {...props} type="number">
            {props.children}
        </input>
    )
};

export default NumberInput;