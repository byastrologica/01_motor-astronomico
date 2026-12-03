import test from "node:test";
import assert from "node:assert/strict";
import {generateRawChart} from "../src/astronomy-core/raw-chart-generator.js";
import {calculateHouses} from "../src/astronomy-core/swiss-ephemeris-adapter.js";

test("Reykjavík preserves valid Placidus houses and marks only unvalidated mundane positions",()=>{
  const cases=[
    ["2022-08-11","16:28:00","LILITH_MEDIA"],["1951-12-28","16:38:00","LUA"],
    ["1968-08-18","13:58:00","LUA"],["2021-11-21","08:55:00","VENUS"],
    ["1990-10-29","02:16:00","LILITH_MEDIA"]];
  for(const [date,time,body] of cases){
    const chart=generateRawChart({date,time,latitude:64.13548,longitude:-21.89541,timezone:"Atlantic/Reykjavik",houseSystem:"P"});
    assert.equal(chart.input.houseSystem,"P");
    assert.equal(chart.houses.length,12);
    assert.equal(typeof chart.angles.asc,"number");
    const object=chart.objects.find(o=>o.id===body);
    assert.ok(Number.isInteger(object.house));
    assert.equal(object.mundaneHousePosition,null);
    assert.equal(object.mundaneHousePositionUnavailableReason,"CIRCUMPOLAR_PROCEDURE_NOT_VALIDATED");
    assert.equal(typeof chart.objects.find(o=>o.id==="SOL").mundaneHousePosition,"number");
  }
});

test("truly unavailable Placidus cusps still reject a substituted house system",()=>{
  assert.throws(()=>calculateHouses({latitude:69.65,longitude:18.96,julianDay:2451545,houseSystem:"P"}),/Porphyry/);
});
