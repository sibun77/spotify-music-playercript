//console.log("let's write javascript");
let currentSong = new Audio()
let songs;
let currFolder;

function formatTime(totalSeconds) {
  if (isNaN(totalSeconds) || totalSeconds < 0) {
    return "00:00"
  }
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);

  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}


async function getSongs(Folder) {
  currFolder = Folder
  let a = await fetch(`http://127.0.0.1:3000/TUTE_84/${currFolder}/`);
  let response = await a.text();
  let div = document.createElement("div")
  div.innerHTML = response;
  let as = div.getElementsByTagName("a")
  songs = [];
  for (let index = 0; index < as.length; index++) {
    const element = as[index];
    if (element.href.endsWith(".mp3")) {
      songs.push(element.href.split(`${currFolder}/`)[1])
    }
  }


  let songUL = document.querySelector(".songList").getElementsByTagName("ul")[0]
  songUL.innerHTML = ""
  for (const song of songs) {
    songUL.innerHTML += `
    
                            <li>
                            <img src="image/music.svg" alt="" width="16px">
                            <span class="info">${song.replaceAll("%20", " ")} </span>
                            <span>&nbsp;Play Now&nbsp;&nbsp;</span>
                            <img src="image/play.svg" alt="" width="30px" style="filter:invert(1);">
                            </li>`;
  }

  //attach an event listener
  Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach(e => {
    e.addEventListener("click", () => {
      playMusic(e.querySelector(".info").innerHTML);
    }
    )
  });

  prev.addEventListener("click", () => {
    let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])
    //alternative: let index = songs.indexOf(currentSong.src.split("/").pop());

    if ((index - 1) >= 0) {
      playMusic(songs[index - 1])
    }
  }
  )
  next.addEventListener("click", () => {
    let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])
    if ((index + 1) < songs.length) {
      playMusic(songs[index + 1])
    }
  }
  )
  return songs;

}

const playMusic = (track, pause = false) => {
  currentSong.src = `${currFolder}/` + track
  if (!pause) {
    currentSong.play();
    play.src = "image/pause.svg"
  }
  document.querySelector(".songinfo").innerHTML = (track.slice(0, 9) + "...");
  document.querySelector(".songtime").innerHTML = "00.00/00.00"
}

async function displayAlbams() {
  let a = await fetch('http://127.0.0.1:3000/TUTE_84/songs/')
  let response = await a.text();
  let div = document.createElement("div")
  div.innerHTML = response;
  let anchors = div.getElementsByTagName("a")
  let array = Array.from(anchors)
  for (let index = 0; index < array.length; index++) {
    const e = array[index];

    if (e.href.includes("/songs")) {
      let folder = e.href.split("/").slice(-2)[0]
      //get a meta data of a folder
      let a = await fetch(`http://127.0.0.1:3000/TUTE_84/songs/${folder}/info.json`)
      let response = await a.json();
      cardContainer = document.querySelector(".cardContainer")
      cardContainer.innerHTML += `<div data-folder="${folder}" class="card">
      <div class="play">
          <svg height="40px" width="40px" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 496.158 496.158" xml:space="preserve" fill="#000000" stroke="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path style="fill:#1ed760;" d="M496.158,248.085c0-137.021-111.07-248.082-248.076-248.082C111.07,0.002,0,111.062,0,248.085 c0,137.002,111.07,248.071,248.083,248.071C385.088,496.155,496.158,385.086,496.158,248.085z"></path> <path style="fill:#000000;" d="M370.805,235.242L195.856,127.818c-4.776-2.934-11.061-3.061-15.951-0.322 c-4.979,2.785-8.071,8.059-8.071,13.762v214c0,5.693,3.083,10.963,8.046,13.752c2.353,1.32,5.024,2.02,7.725,2.02 c2.897,0,5.734-0.797,8.205-2.303l174.947-106.576c4.657-2.836,7.556-7.986,7.565-13.44 C378.332,243.258,375.452,238.096,370.805,235.242z"></path> </g></svg>
      </div>
      <div class="secimg"><img src="songs/${folder}/c1.png" alt=""></div>
      
      <h2>${response.title}</h2>
      <p>${response.description}</p>
  </div>`
    }
  }
  //load the play list whenever card is clicked
  Array.from(document.getElementsByClassName("card")).forEach(e => {
    e.addEventListener("click", async item => {
      songs = await getSongs(`songs/${item.currentTarget.dataset.folder}`)
      playMusic(songs[0])
    })
  }
  )
}

async function main() {
  //get the list of songs
  await getSongs("songs/hindi");
  playMusic(songs[0], true)

  displayAlbams();

  currentSong.addEventListener("ended", () => {
    let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);
    if ((index + 1) < songs.length) {
      playMusic(songs[index + 1]); // Play the next song
    }
    else {
      playMusic(songs[0]); // Loop back to the first song if it reaches the last song
    }
  });

  //attach an event listener to play, next and previous
  let play = document.getElementById("play");
  play.addEventListener("click", () => {
    if (currentSong.paused) {
      currentSong.play();
      play.src = "image/pause.svg"
    }
    else {
      currentSong.pause()
      play.src = "image/play.svg"
    }
  }
  )
  //listen for timeupdate event
  currentSong.addEventListener("timeupdate", () => {
    document.querySelector(".songtime").innerHTML = `${formatTime(currentSong.currentTime)}/${formatTime(currentSong.duration)}`;
    document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%"
  }
  )

  //add an event listener to seek
  document.querySelector(".seekbar").addEventListener("click", e => {
    let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100
    document.querySelector(".circle").style.left = percent + "%";
    currentSong.currentTime = ((currentSong.duration) * percent) / 100
  })
}
// add eventlistener for hamburger
document.querySelector(".hamburger").addEventListener("click", () => {
  document.querySelector(".left").style.left = 0
}
)
// add eventlistener for close
document.querySelector(".close").addEventListener("click", () => {
  document.querySelector(".left").style.left = "-120%"
})



//add event ot volume 
document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e) => {
  currentSong.volume = parseInt(e.target.value) / 100;
  /* alternative method
  document.querySelector(".range input").addEventListener("input", (e) => {
    currentSong.volume = e.target.value / 100;
  });
  */

  if(currentSong.volume > 0){
    document.querySelector(".volume > img").src=document.querySelector(".volume > img").src.replace("mute.svg","volume.svg")
  }
  else{
    document.querySelector(".volume > img").src=document.querySelector(".volume > img").src.replace("volume.svg","mute.svg")
  }
}
)

//add event listener to mute the track
document.querySelector(".volume img").addEventListener("click", e => {
  if (e.target.src.includes("volume.svg")) {
    e.target.src = e.target.src.replace("volume.svg", "mute.svg")
    currentSong.volume = 0
    document.querySelector(".range input").value=0;
  }
  else {
    e.target.src = e.target.src.replace("mute.svg", "volume.svg")
    currentSong.volume = .1
    document.querySelector(".range input").value=10;
  }
}
)



main()
