import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";

import "../styles/Dashboard.css";

export default function Dashboard() {

  const [typeData, setTypeData] = useState([]);
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [year, setYear] = useState("");
  const [rating, setRating] = useState("");
  const [country, setCountry] = useState("");

  // DATA
  useEffect(() => {
    axios.get("http://127.0.0.1:3001/api/netflix")
      .then(res => setMovies(res.data))
      .catch(err => console.log(err));
  }, []);

  useEffect(() => {
    axios.get("http://127.0.0.1:3001/api/stats/type")
      .then(res => setTypeData(res.data))
      .catch(err => console.log(err));
  }, []);

  // FILTRO
  const filteredMovies = movies.filter(item => {

    const matchSearch = item.TITLE?.toLowerCase().includes(search.toLowerCase());
    const matchYear = year ? item.RELEASE_YEAR == year : true;
    const matchRating = rating ? item.RATING === rating : true;
    const matchCountry = country ? item.COUNTRY === country : true;

    return matchSearch && matchYear && matchRating && matchCountry;
  });

  // OPCIONES
  const years = [...new Set(movies.map(m => m.RELEASE_YEAR))].sort();
  const ratings = [...new Set(movies.map(m => m.RATING))];
  const countries = [...new Set(movies.map(m => m.COUNTRY))];

  // STATS
  const dynamicStats = filteredMovies.reduce((acc, item) => {
    acc[item.TYPE] = (acc[item.TYPE] || 0) + 1;
    return acc;
  }, {});

  const chartData = Object.keys(dynamicStats).map(k => ({
    TYPE: k,
    TOTAL: dynamicStats[k]
  }));

  const pieData = Object.keys(dynamicStats).map(k => ({
    name: k,
    value: dynamicStats[k]
  }));

  const COLORS = ["#e50914", "#b81d24", "#8884d8", "#82ca9d"];

  // KPI
  const totalMovies = filteredMovies.filter(i => i.TYPE === "Movie").length;
  const totalTV = filteredMovies.filter(i => i.TYPE === "TV Show").length;

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="logo">NETFLIX</div>
        <div className="menu">📊 Dashboard</div>
        <div className="menu">🎬 Movies</div>
        <div className="menu">📺 TV Shows</div>
      </aside>

      {/* MAIN */}
      <div className="main">

        {/* FILTROS */}
        <div className="filters">

          <select value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">All Years</option>
            {years.map(y => <option key={y}>{y}</option>)}
          </select>

          <select value={rating} onChange={(e) => setRating(e.target.value)}>
            <option value="">All Ratings</option>
            {ratings.map(r => <option key={r}>{r}</option>)}
          </select>

          <select value={country} onChange={(e) => setCountry(e.target.value)}>
            <option value="">All Countries</option>
            {countries.map(c => <option key={c}>{c}</option>)}
          </select>

        </div>

        {/* SEARCH */}
        <input
          className="search"
          type="text"
          placeholder="🔍 Buscar..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* KPIs */}
        <div className="kpiContainer">

          <div className="kpiCard">
            <h3>Movies</h3>
            <p>{totalMovies}</p>
          </div>

          <div className="kpiCard">
            <h3>TV Shows</h3>
            <p>{totalTV}</p>
          </div>

          <div className="kpiCard">
            <h3>Total</h3>
            <p>{filteredMovies.length}</p>
          </div>

        </div>

        {/* CHARTS */}
        <div className="grid">

          <div className="card">
            <h3>Distribution</h3>

            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="TYPE" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="TOTAL" fill="#e50914" />
              </BarChart>
            </ResponsiveContainer>

          </div>

          <div className="card">
            <h3>Percentage</h3>

            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} dataKey="value" outerRadius={90} label>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

          </div>

        </div>

      </div>
    </div>
  );
}