// stickey ====//
function stickey() {
  var top_nav = document.getElementById('top_nav')
  var tooglestickey = "is-stickey";

  window.addEventListener('scroll', () => {
    const curentscrool = pageYOffset;
    if (curentscrool > 100) {
      top_nav.classList.add(tooglestickey)
    }
    else {
      top_nav.classList.remove(tooglestickey)
    }
  })
}



function slider() {
  new Swiper('.swiper-container', {
    loop: true,
    nextButton: '.swiper-button-next',
    prevButton: '.swiper-button-prev',
    slidesPerView: 1,
    paginationClickable: true,
    // autoplay: {
    //   delay: 000,
    //   disableOnInteraction: false,
    // },

  });
}

function animaction() {
  AOS.init({
    duration: 2000,
  })
}

function slide() {
  $('.slick-carsole').slick({
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 5,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 4000,
    arrows: true,
    responsive: [{
      breakpoint: 600,
      settings: {
        slidesToShow: 2,
        slidesToScroll: 1
      }
    },
    {
      breakpoint: 400,
      settings: {
        arrows: false,
        slidesToShow: 1,
        slidesToScroll: 1
      }
    },
    {
      breakpoint: 380,
      settings: {
        arrows: false,
        slidesToShow: 1,
        slidesToScroll: 1
      }
    }
  ]
  });
}

function mobilemenu() {
  var mobile_btn = document.getElementById("menu_btn");
  var mobile_fun = document.getElementById("mobile_nav")
  var close = document.getElementById("close_icon")
  if (mobile_btn) {
    mobile_btn.onclick = function () {
      mobile_fun.style.display = "block"
    }
  }
  if (close) {
    close.onclick = function () {
      mobile_fun.style.display = "none"
    }
  }
}




function taps() {
  var nav = document.querySelectorAll('.navitems-1');
  var content = document.querySelectorAll('.content-1')
  nav.forEach((navi) => {
    navi.addEventListener("click",()=>{ 
      const dd = document.querySelectorAll('.navitems-1.act');
      if(dd){
        dd.forEach((d)=>{
          d.classList.remove('act');
          const target =d.getAttribute('data-target');
          document.getElementById(target).classList.remove('contentactive');
        });
      }
    navi.classList.add('act')
    const target =navi.getAttribute('data-target');
    document.getElementById(target).classList.add('contentactive');
  });
  })
}


function bookingSection(){
  var booking = document.querySelectorAll('#booking-btn')
  var booking_id= document.getElementById('booking-id')
  var car = document.getElementById('car-ra')
  
  booking.forEach(x=>{
    if(x){
      x.onclick= function(){
        booking_id.style.display="none";
        car.style.display="block"
      }
    }
  })
}