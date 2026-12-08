const express = require('express');
const app = express();
path = require("path");
var bodyParser = require('body-parser');
const port = process.env.PORT || 8080; 
const bcrypt = require('bcrypt');
var cookieParser = require("cookie-parser");
app.use(cookieParser())
var jwt = require('jsonwebtoken');


app.set("views", path.join(__dirname, "views"));
app.set('view engine', 'ejs');


app.use( express.static( "public" ) );


// import sqlite3 from "sqlite3";

const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const { features } = require('process');


const genres = ["Musical", "Adult",
    "Crime",
    "Sci-Fi",
    "Documentary",
    "Sport",
    "Horror",
    "History",
    "Music",
    "Family",
    "Reality-TV",
    "Western",
    "Mystery",
    "Thriller",
    "Adventure",
    "War",
    "Comedy",
    "Biography",
    "Drama",
    "Film-Noir",
    "Action",
    "Romance",
    "Animation",
    "Fantasy"
]
const db = new sqlite3.Database("farter_2.db");




(async () => {

  
  // open the database
  const db2 = await open({
    filename: 'farter_2.db',
    driver: sqlite3.Database
  })

  db2.exec(`CREATE TABLE IF NOT EXISTS users (
    username VARCHAR,
    passwordx VARCHAR
  );`)

   db2.exec(`CREATE TABLE IF NOT EXISTS users_data (
    username VARCHAR,
    fav_movies VARCHAR
  );`)

   db2.exec(`CREATE TABLE IF NOT EXISTS users_lists (
    list_id VARCHAR,
    username VARCHAR,
    list_name VARCHAR,
    movie_id VARCAHR,
    thumbnail VARCAHR
  );`)

  db2.exec(`CREATE TABLE IF NOT EXISTS history (
    user_id VARCHAR,
    query VARCHAR,
    timestamp INTEGER
  );`)


  async function get_rows(query) {
    rows = await db2.all(query);
    return rows;
  }

  app.post('/send_feature_associates', jsonParser, async (request, response) => {
    feature_n = request.body["feature_name"]; 

    query = `SELECT * FROM features WHERE name LIKE "${feature_n}"`;

    f_row = await get_rows(query);
    f_associates = JSON.parse(f_row[0]['associates']);

    associate_list = []

    for (i=1; i<6; i++) {
      query = `SELECT COUNT(*) FROM movies WHERE keywords LIKE '%"${f_associates[i]['name']}"%' AND keywords LIKE '%"${feature_n}"%'`;
      associate_moviecount = await db2.all(query);
      associate = {"name": f_associates[i]["name"], "moviecount": associate_moviecount[0]["COUNT(*)"]};

      associate_list.push(associate);
    }

    response.send(associate_list);




  })



  app.get([`/map`], async (request, response) => {
    response.render("map", {dat:"some"})

  })

  app.get([`/f/:name`, `/f/:name/:name1`], async (request, response) => {

    let user;
    try { 
    user_check = jwt.verify(request.cookies.toky, "shhhhh"); 
    user = true;
    } catch {
      user = false;
    }
    
    const { name } = request.params
    query = `SELECT * FROM features WHERE name LIKE "${name}"`;

    f_row = await get_rows(query);


    f_associates = JSON.parse(f_row[0]['associates']);


    /// load feature associate page 
    if (f_associates) {
      if (request.params.name1) {
        name2 = request.params.name1;

        quer = `SELECT * FROM movies WHERE keywords LIKE '%"${name}"%' AND keywords LIKE '%"${name2}"%' ORDER BY imdb_votes DESC limit 20;`;
        db.all(quer, function (err, rows) {
          response.render("second shit", { path: `${name} > ${name2}`, fuck: rows, associate_moviecount: associate_moviecount});
        })
      }
      else { /// load feature page 
        assocas = { "f_name": name }
        associates_moviecount = []
        for (i = 1; i < 5; i++) {
          associate_moviecount = await db2.all(`SELECT COUNT(*) FROM movies WHERE keywords LIKE '%"${f_associates[i]['name']}"%' AND keywords LIKE '%"${name}"%'`);
          assoca_movies = await get_rows(`SELECT * FROM movies WHERE keywords LIKE '%"${f_associates[i]['name']}"%' AND keywords LIKE '%"${name}"%' ORDER BY imdb_votes DESC limit 10;`);
          assocas[f_associates[i]['name']] = {"movies": assoca_movies, "movie_count": associate_moviecount[0]};
        }
        response.render("shit", { fuck: assocas, user: user, movie_count: f_row[0]['movie_count']});
      }
    } else {
      quer = `SELECT * FROM movies WHERE keywords LIKE '%"${name}"%' ORDER BY imdb_votes DESC limit 20;`
      console.log(quer);
      db.all(quer, function (err, rows) {
        response.render("second shit", { path: `${name}`, fuck: rows });
      })
    }



  })


  


  app.post('/useyx', jsonParser, (request, response) => {
    query = request.body["A"]
    db.all(query, function (err, rows) {
      response.send(rows);
    })
  })


  
})();







var jsonParser = bodyParser.json()



app.post('/usey', jsonParser, async (request, response) => {

  console.log("that", request);

  const db2 = await open({
    filename: 'farter_2.db',
    driver: sqlite3.Database
  })

  async function get_rows(query) {
    rows = await db2.all(query);
    return rows;
  }


    console.log(request.body["b"]);
    if (request.body["b"].length > 0) {
      query = request.body["b"];
    } else {
      query = `SELECT * FROM features ORDER BY movie_count DESC limit 15;`;
    }

    lstr = []

    if (request.body["c"]) {
      send_associated_categories(request.body["b"], request.body["c"])
    } 

    else {
      if (request.body["autocomplet"]) {
        if (request.body["b"].length > 1) {
          query1 = request.body["b"][0];
          query2 = request.body["b"][1];
          lstr = []

          
          filtered_genres = []
          for (i=0; i<genres.length; i++) {
            if (genres[i].toLowerCase().includes(request.body["b"][2])) {
              filtered_genres.push(genres[i])
            } 
          }
          
          
          autocomplet_features = await db2.all(query1);

          if (lstr.length == 0) {
            lstr.push(autocomplet_features);
          }
          
          autocomplet_movies = await db2.all(query2);
          if (lstr.length == 1) {

            lstr.push(autocomplet_movies);
          }
          
          if (lstr.length == 2) {
            console.log(lstr.length, 'should be < 2'); 
            lstr.push(filtered_genres); 
          }

          // if (lstr.length<5){
            response.send(lstr);
          // }

        } else {
          // Inner condition autocomplete
          usinput = request.body["b"][0];
          query1 = `SELECT * FROM features WHERE name LIKE '%${usinput}%' LIMIT 5`;

          autocomplet_features = await db2.all(query1);
          autocomplet_genres = []


          for (i=0; i<genres.length; i++) {
            if (genres[i].toLowerCase().includes(usinput)) {
              autocomplet_genres.push(genres[i])
            }
          } 

          autocomplet_features = autocomplet_features.map((feature) => {return feature['name']});
          response.send([autocomplet_features, autocomplet_genres]);
        }
        

        


      }
      else {

        history = await db2.all("SELECT * FROM history");

        db.all(query, function (err, rows) {
          // if (request.cookies.toky);
          try {
            user = jwt.verify(request.cookies.toky, "shhhhh");
            response.send([rows, history, "user"]);
          } catch {
            response.send([rows, history]);
          }
          
        })
      }
    }


    async function send_associated_categories(f_name, amount) {
      query = `SELECT * FROM features WHERE name LIKE "${f_name}"`;

      f_row = await get_rows(query);

      f_associates = JSON.parse(rows[0]['associates']);

      assocas = { "f_name": f_name }
      for (i = amount; i < amount + 5; i++) {
        associate_moviecount = await db2.all(`SELECT COUNT(*) FROM movies WHERE keywords LIKE '%"${f_associates[i]['name']}"%' AND keywords LIKE '%"${f_name}"%'`);
        assoca_movies = await get_rows(`SELECT * FROM movies WHERE keywords LIKE '%"${f_associates[i]['name']}"%' AND keywords LIKE '%"${f_name}"%' ORDER BY imdb_votes DESC limit 10;`);
        assocas[f_associates[i]['name']] = {"movies": assoca_movies, "movie_count": associate_moviecount[0]};
      }
      response.send(assocas);
    }

    // Gets feature name from frontend, getting it's associates list - sends the next 5 that hasn't been sent.
    // Frontend also sends the amount that's been sent (i.e, the amount of times page has been scrolled down), and so the function 
    // sends only those associates with index higher then that amount 


  })






  app.post('/user_check', jsonParser, async (request, response) => { 
    try {
      user = jwt.verify(request.cookies.toky, "shhhhh");
      response.send(["user"]);
    } catch {
      response.send(["none"]);
    }
  })


app.get('/', (request, response) => {
  response.sendFile(path.join(__dirname, "visual.html"));
})







// Using EJS 
app.get(`/m/:name`, async (request, response) => {
  const { name } = request.params
  zzza = ["aAAAzzzz", "zxc"]
  // response.send(`<p class="feature_name">new toy${name}</p>`);


   let user;
    try { 
    user_check = jwt.verify(request.cookies.toky, "shhhhh"); 
    user = true;
  } catch {
    user = false;
  }

  console.log(name);
  query = `SELECT * FROM movies WHERE my_index LIKE ${name} limit 10;`;
  console.log(query);

  const db2 = await open({
    filename: 'farter_2.db',
    driver: sqlite3.Database
  }) 

  movierow = await db2.all(query);
  movieuserslists = await db2.all(`SELECT DISTINCT list_name, * FROM users_lists WHERE movie_id LIKE ${movierow[0]['id']}`);


  
  response.render("woz", { movie: movierow[0], lists: movieuserslists, user: user});



  console.log(JSON.stringify(zzza));

})



// List page 
app.get(`/l/:name`, async (request, response) => {
  const { name } = request.params
  query = `SELECT * FROM users_lists WHERE list_id LIKE "${name}" limit 10;`;

  const db2 = await open({
    filename: 'farter_2.db',
    driver: sqlite3.Database
  }) 

  listmovies = await db2.all(query);
  console.log(listmovies);


  l = ''
  for (let i = 0; i < listmovies.length; i++) {
    l = l + `"${listmovies[i]['movie_id']}"` + ", "
  }


  query2 = `SELECT * FROM movies
    WHERE id IN (${l.slice(0, l.length - 2)}) limit 20;`

  listmoviesmetadata = await db2.all(query2);
  console.log(listmoviesmetadata);
  response.render("list", {list_movies: listmoviesmetadata});

})





// Genre page 
app.get(`/g/:name`, async (request, response) => {
  const { name } = request.params
  query = `SELECT * FROM movies WHERE genre LIKE '%"${name}"%' ORDER BY imdb_votes DESC limit 10;`;

  const db2 = await open({
    filename: 'farter_2.db',
    driver: sqlite3.Database
  }) 

  genremovies = await db2.all(query);
  genre_moviecount = await db2.all(`SELECT COUNT(*) FROM movies WHERE genre LIKE '%"${name}"%'; `)


  genre_movies = {}
  genre_movies[name] = genremovies;
  genre_movies["count"] = genre_moviecount['COUNT(*)'];


  response.render("genre", {genre_movies: genre_movies});

})




// Genre page 
app.get(`/actor/:name`, async (request, response) => {
  const { name } = request.params

  const db2 = await open({
    filename: 'farter_2.db',
    driver: sqlite3.Database
  }) 


  actor_movies = await db2.all(`SELECT * FROM movies WHERE "cast" LIKE '%"id": ${name}%'`);

  actor_name = ""
  for (let i = 0; i < JSON.parse(actor_movies[0]["cast"]).length; i++) {

    if (JSON.parse(actor_movies[0]["cast"])[i]['id'] === parseInt(name)) {
      actor_name = JSON.parse(actor_movies[0]["cast"])[i]['name'];
    }
  }

  
  // console.log(actor_movies);


  


  response.render("actor_page", {actor_movies: actor_movies, actor_name});

})



// Search uniq 
app.get(`/s/:name`, async (request, response) => {
  const { name } = request.params
  console.log(name);

  conditions = name.split(';');

  // for (let i=0; i<conditions.length; i++) {
  query = `SELECT * FROM movies WHERE ${conditions[0].split(':')[0]} LIKE '%"${conditions[0].split(':')[1]}"%' ORDER BY imdb_votes DESC limit 10;`;
  // }
  
  const db2 = await open({
    filename: 'farter_2.db',
    driver: sqlite3.Database
  }) 

  querymovies = await db2.all(query);
  genre_moviecount = await db2.all(`SELECT COUNT(*) FROM movies WHERE genre LIKE '%"${name}"%'; `)


  // console.log(genremovies, query, genre_moviecount, "genremovies");
  // query_movies = {}
  // genre_movies[name] = genremovies;
  // genre_movies["count"] = genre_moviecount['COUNT(*)'];
  querymovies = {movies: querymovies, conditions: conditions};


  response.render("visual", {query_movies: querymovies});

})





app.post('/singlemovie', jsonParser, async (request, response) => {
  query = `SELECT * FROM movies WHERE id LIKE ${request.body["movie_id"]}`;

  const db2 = await open({
    filename: 'farter_2.db',
    driver: sqlite3.Database
  }) 

  userdata = await db2.all(query);
  response.send([userdata[0]]);

    
  }) 

app.post('/general_search', jsonParser, async (request, response) => {
  

  features_query = request.body["queries"][0];
  movies_query = request.body["queries"][1];
  lists_query = `SELECT * FROM users_lists WHERE list_name LIKE '%${request.body['queries'][2]}%'; `

  

  const db2 = await open({
    filename: 'farter_2.db',
    driver: sqlite3.Database
  }) 


  features_ = await db2.all(features_query);
  movies = await db2.all(movies_query); 
  lists = await db2.all(lists_query);
  

  response.send({movies: movies, features: features_, lists: lists})



})

  







// Users stuff 
app.post(`/userdata`, jsonParser, async (req, res) => {
  let moviename = req.body["moviename"];
  let timestamp = req.body["time"];
  console.log("That")
  
  let user;
  try { 
    user = jwt.verify(req.cookies.toky, "shhhhh"); 
  } catch {
    user = false;
  }
  
  if (user) {
      console.log(req.body, "moviename");
      const db2 = await open({
          filename: 'farter_2.db',
          driver: sqlite3.Database
        }) 

    if (req.body["history"]) {
      console.log("Added to history");

      db2.exec(`INSERT INTO users_data
              VALUES ("${user["username"]}", "none", "${moviename}", ${timestamp}) `);
      }

    else {

      
    if (req.body['list_']) {
      console.log('list!!!!!!', moviename);
      
      suchlist = await db2.all(`SELECT * FROM users_lists WHERE username LIKE "${user['username']}" AND list_name LIKE "${req.body['list_']}"`);
      console.log(suchlist.list_id, "suchlist");
      

      if (suchlist.length < 1) {
        db2.exec(`INSERT INTO users_lists
              VALUES (hex(randomblob(7)), "${user["username"]}", "${req.body['list_']}", "${moviename}", "${moviename}"); `);
      } else {
        db2.exec(`INSERT INTO users_lists
              VALUES ("${suchlist[0]['list_id']}", "${user["username"]}", "${req.body['list_']}", "${moviename}", "${suchlist[0]['thumbnail']}"); `);
      }
      
    } else {
      db2.exec(`INSERT INTO users_data
              VALUES ("${user["username"]}", "${moviename}", "none", "none");`);
      console.log("added to default list");

    }
  }
    console.log("movie saved");
    res.send(["Movie saved"]);
  } else {
    console.log("Sign in required");
    res.send(["Sign in required"]);
  }
  

}) 


function filtering_data_to_query() {
  movies_query = `SELECT * FROM movies WHERE name LIKE "%${filtering_data["query"]}%" `;
  if (filtering_data["features"]) {
    for (let i=0; i<filtering_data["features"].length; i++) {
      movies_query += ` AND keywords LIKE '%"${filtering_data["features"][i]}"%'`
    }
  } 
  if (filtering_data["genres"]) {
    for (let i=0; i<filtering_data["genres"].length; i++) {
      movies_query += ` AND Genre LIKE '%"${filtering_data["genres"][i]}"%'`
    }
  } 
  nobkeys = Object.keys(filtering_data).slice(-3);
  console.log(nobkeys);
  for (i = 0; i < nobkeys.length; i++) {
    snipet = ` AND ${nobkeys[i]} BETWEEN ${filtering_data[nobkeys[i]]["min"]} AND ${filtering_data[nobkeys[i]]["max"]}`;
    movies_query += snipet;
    if (i == nobkeys.length - 1) {
        movies_query += ` ORDER BY imdb_votes DESC`;
    }
  }

  return movies_query;
}


let filtering_data;
let amount = 0;
app.post(`/general_search_`, jsonParser, async (req, res) => {
  filtering_data = req.body["search_data_"]; 
  console.log(filtering_data);

  amount = 0;

  movies_query = `SELECT * FROM movies WHERE name LIKE "%${filtering_data["query"]}%" `;
  if (filtering_data["features"]) {
    for (let i=0; i<filtering_data["features"].length; i++) {
      movies_query += ` AND keywords LIKE '%"${filtering_data["features"][i]}"%'`
    }
  } 
  if (filtering_data["genres"]) {
    for (let i=0; i<filtering_data["genres"].length; i++) {
      movies_query += ` AND Genre LIKE '%"${filtering_data["genres"][i]}"%'`
    }
  } 

  if (Object.keys(filtering_data).length > 3) {
    nobkeys = Object.keys(filtering_data).slice(-3);
    for (i = 0; i < nobkeys.length; i++) {
    snipet = ` AND ${nobkeys[i]} BETWEEN ${filtering_data[nobkeys[i]]["min"]} AND ${filtering_data[nobkeys[i]]["max"]}`;
    movies_query += snipet;
    if (i == nobkeys.length - 1) {
        movies_query += ` ORDER BY imdb_votes DESC LIMIT 5`;
    }
  }
  } else {
    movies_query += ` ORDER BY imdb_votes DESC LIMIT 5`;
  }
  
  features_query = `SELECT * FROM features WHERE name LIKE "%${filtering_data["query"]}%" LIMIT 5;`;
  lists_query = `SELECT * FROM users_lists WHERE list_name LIKE '%${filtering_data["query"]}%'; `
  actors_query = `SELECT * FROM actors WHERE name LIKE '%${filtering_data["query"]}%'; `



  const db2 = await open({
    filename: 'farter_2.db',
    driver: sqlite3.Database
  }) 

  console.log(movies_query);

  features_ = await db2.all(features_query);
  movies = await db2.all(movies_query); 
  lists = await db2.all(lists_query);
  actors = await db2.all(actors_query);

  console.log(actors, "actors")

  genres_ = []
  for (i=0; i<genres.length; i++) {
    if (genres[i].toLowerCase().includes(filtering_data["query"])) {
      genres_.push(genres[i])
    } 
  }

  // Add search to history 
  const timestamp = req.body["timestamp_"]
  
  db2.exec(`INSERT INTO history
            VALUES ("${"user_id"}", '${JSON.stringify(filtering_data)}', "${timestamp}"); `);


  history = await db2.all("SELECT * FROM history");


  res.send({movies: movies, features: features_, lists: lists, genres_, actors: actors});
  
})


app.post(`/search_features_`, jsonParser, async (req, res) => {
  query = req["body"]["content__"]; 

  features_query = `SELECT * FROM features WHERE name like "%${query}%" LIMIT 5`; 

  const db2 = await open({
    filename: 'farter_2.db',
    driver: sqlite3.Database
  }) 

  features_ = await db2.all(features_query);

  res.send({features: features_});


})


app.post(`/add_feature_to_movie_`, jsonParser, async (req, res) => {
  

  suggested_feature = req["body"]["suggested_feature"];
  movie_id = req["body"]["movie_id"];


  
  const db2 = await open({
    filename: 'farter_2.db',
    driver: sqlite3.Database
  }) 
  
  
//   db2.exec(`UPDATE movies
// SET suggested_features = json_array(json_extract(suggested_features, '$'), "${suggested_feature}")
// WHERE my_index = ${movie_id};
// `);


  current_suggested = await db2.all(`SELECT suggested_features FROM movies
        WHERE my_index = ${movie_id};`);



  if (current_suggested[0]["suggested_features"]) {
    current_suggested = JSON.parse(current_suggested[0]["suggested_features"]); 
    current_suggested.push(suggested_feature)
  } else {
    current_suggested = [suggested_feature];
  }


   db2.exec(`UPDATE movies
      SET suggested_features = '${JSON.stringify(current_suggested)}'
      WHERE my_index = ${movie_id};
    `);

  res.send({features: features_});


})



app.post(`/add_cond_to_favorites`, jsonParser, async (req, res) => {
  console.log("adding");

  condition = req.body["cond_id"];

  console.log(condition);

  

   const db2 = await open({
    filename: 'farter_2.db',
    driver: sqlite3.Database
  }) 

  let user;
  try { 
  user_check = jwt.verify(req.cookies.toky, "shhhhh"); 
  console.log(user_check);
  user = true;
  } catch {
    user = false;
    status_ = "must login";
  }

  if (user) {
    
  db2.exec(`CREATE TABLE IF NOT EXISTS users_fav_conditions (
    username VARCHAR,
    conditions VARCHAR
  );`)


  conditions = await db2.all(`SELECT * FROM users_fav_conditions WHERE username LIKE "${user_check['username']}"`);
  if (conditions.length > 0) {
    conditions = JSON.parse(conditions[0]["conditions"]);
    conditions.push(condition);
    db2.exec(`UPDATE users_fav_conditions
      SET conditions = '${JSON.stringify(conditions)}'
      WHERE username = "${user_check['username']}";
    `);

    console.log(`UPDATE users_fav_conditions
      SET conditions = "${JSON.stringify(conditions)}"
      WHERE username = "${user_check['username']}";
    `);
  } else {
    conditions = [];
    conditions.push(condition);

    console.log(`INSERT INTO users_fav_conditions
             VALUES ("${user_check["username"]}", '${JSON.stringify(conditions)}');`)
     db2.exec(`INSERT INTO users_fav_conditions
             VALUES ("${user_check["username"]}", '${JSON.stringify(conditions)}');`);
  } 

  status_ = "condition added";


  } 

  res.send([status_]);
 
})






app.post(`/load_more`, jsonParser, async (req, res) => {
    console.log("ssssend more");
    const db2 = await open({
        filename: 'farter_2.db',
        driver: sqlite3.Database
      }) 
    if (req.body["enter"]) {
      amount = amount + 5;
      console.log("sending more");
      

      movies_query = filtering_data_to_query(filtering_data);
      movies_query = movies_query + ` LIMIT ${amount}, ${5}`
      movies = await db2.all(movies_query);

      console.log(movies_query);

      res.send({movies: movies})
    } else {
      amount = amount + 5;
      console.log("sending more");
      

      features_query = `SELECT * FROM features LIMIT ${amount}, ${5}`
      features_ = await db2.all(features_query);

      console.log(features_query);

      res.send({features: features_})
    }



})









app.use(express.urlencoded({ extended: false }));
users_ = []
app.post(`/signup`, jsonParser, async (req, res) => {

  


  // try {
    
    const username = req.body["usernamex"];
    const password = req.body["password"];
    console.log("password", password)
    
    // const user = { name:username, password:hashed };
    const db2 = await open({
      filename: 'farter_2.db',
      driver: sqlite3.Database
    }) 

    
    console.log((await db2.all(`SELECT * FROM users WHERE username LIKE "${username}"`)))
    if ((await db2.all(`SELECT * FROM users WHERE username LIKE "${username}"`)).length < 1) {
      console

      if (password.length < 8) {
        res.send(["Password too short"]);
      } else {
        if (req.body['enter']) {
          const salt = await bcrypt.genSalt();
          const hashed = await bcrypt.hash(req.body["password"], salt);
          db2.exec(`INSERT INTO users
            VALUES ("${username}", "${hashed}"); `);
          console.log("user created");
          // res.redirect("/profile");
          // res.send(["User created"]);
        } else {
          res.send(["Password good"]);
        }
      }
    } else {
      console.log("User already exist");
      res.send(["User already exist"]);
    }
   
}) 




app.get(`/profile`, async (request, response) => {
  console.log("PROFILE");
  try {
    user = jwt.verify(request.cookies.toky, "shhhhh"); 
    console.log(user, "USHER");

    const db2 = await open({
      filename: 'farter_2.db',
      driver: sqlite3.Database
    }) 

    userdata = await db2.all(`SELECT * FROM users_data WHERE username LIKE "${user['username']}"`);
    console.log(userdata);
    l = ''
    for (let i = 0; i < userdata.length; i++) {
        l = l + `"${userdata[i]['fav_movies']}"` + ", "
    }

    query = `SELECT * FROM movies
    WHERE level_0 IN (${l.slice(0, l.length - 2)}) limit 20;`


    usersmovies = await db2.all(query);
    sob = JSON.stringify(usersmovies);

    favoriteconditions = await db2.all(`SELECT * FROM users_fav_conditions WHERE username LIKE "${user["username"]}"`);
    favoriteconditions = favoriteconditions[0]["conditions"].replaceAll("[", "(").replaceAll("]", ")");
    console.log(favoriteconditions);
    favoriteconditions = await db2.all(`SELECT * FROM history WHERE timestamp in ${favoriteconditions}`)
    console.log(favoriteconditions);

    response.render("profile", {datat: usersmovies, username: user['username'], favoriteconditions : favoriteconditions});



  } catch(err) {
    console.log(err, "SHHSHSH")
  }
  
  

})



app.post("/login", jsonParser, async (req, res) => {
  const db2 = await open({
    filename: 'farter_2.db',
    driver: sqlite3.Database
  })

  console.log(req.body["usernamex"], req.body["password"], "11111n");


  user11 = await db2.all(`SELECT * FROM users WHERE username LIKE "${req.body['usernamex']}";`);
  console.log(user11, "xz");
  

  // try {
    if (await bcrypt.compare(req.body["password"], user11[0]["passwordx"])) {
      // token = "123123asdasd123asdZAZXCZXXX";
      console.log("password correct");
      var token = jwt.sign(user11[0], 'shhhhh');
      console.log("Logged in");
      res.cookie("toky", token, {httpOnly: true});
      // res.redirect("/profile");
      res.send(["success"]);
    } else {
      console.log("wrong password")
      res.send(['wrong password']);
    }
  
}) 

app.post("/logout", jsonParser, async (req, res) => {
  console.log(res.cookie, 'logout');
  res.clearCookie("toky");
  res.send(['logged out']);
  res.end();

})




app.listen(port, () => {
  console.log("Server started on port 8080");
})
