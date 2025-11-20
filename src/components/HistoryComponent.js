import React, {useState, useContext} from "react";
import {SelectBox, Button} from "devextreme-react";
import Box, {
  Item
} from 'devextreme-react/box';


export default function HistoryComponent(props) {
  return (
    <>
      <div className="card">
          <div className={'card-body'}>
              <Box
                  direction="row"
                  width="100%">
                  <Item baseSize={500}>
                      <div >
                          <div className="card-header">
                              <span>Түүх</span>
                          </div>
                          <div className="card-body">
                              <div className="row">
                                  <div className="col-4">2019-04-01</div>
                                  <div className="col-4">Шинэчилсэн</div>
                                  <div className="col-4">Б.Баатар</div>
                              </div>
                              <div className="row">
                                  <div className="col-4">2019-04-01</div>
                                  <div className="col-4">Шинэчилсэн</div>
                                  <div className="col-4">Б.Баатар</div>
                              </div>
                          </div>
                      </div>
                  </Item>
              </Box>
          </div>

      </div>
    </>
  );
}