const { request } = require("express");
const Listing = require("../models/listing");

async function geocodeLocation(location, country) {
  const query = `${location}, ${country}`;

  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=jsonv2&limit=1`,
    {
      headers: {
        "User-Agent": "wanderlust-app",
      },
    }
  );

  const data = await response.json();

  if (!data.length) {
    return null;
  }

  return {
    type: "Point",
    coordinates: [parseFloat(data[0].lon), parseFloat(data[0].lat)],
  };
}




module.exports.index = async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
};

module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
}

module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
      .populate({
        path: "reviews",
        populate: {
          path: "author",
        },
      })
      .populate("owner");
    if (!listing) {
      req.flash("error", "Listing you requested for does not exist!");
      res.redirect("/listings");
    }

    //  console.log(listing);

    res.render("listings/show.ejs", { listing });
}
  

module.exports.createListing = async (req, res, next) => {
 
  // const { title, description, image, price,country, location } = req.body;
  let listing = req.body.listing;
  const newListing = new Listing(listing);
  
  const geometry = await geocodeLocation(listing.location, listing.country);
  if (!geometry) {
    req.flash("error", "Could not find coordinates for this location.");
    return res.redirect("/listings/new");
  }


  newListing.owner = req.user._id;
  newListing.geometry = geometry;

  if (typeof req.file !== "undefined") {
     let url = req.file.path;
  let filename = req.file.filename;
    newListing.image = { url, filename };
  }

    await newListing.save();
    req.flash("success", "Successfully created a new listing!");
    res.redirect("/listings");
}
  


module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    res.redirect("/listings");
  }
  let originalImageUrl = listing.image.url;
 originalImageUrl =  originalImageUrl.replace("/upload" , "/upload/h_300,w_250")
  res.render("listings/edit.ejs", { listing , originalImageUrl });
};

  

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
  let listing = await Listing.findById(id);
  

  const geometry = await geocodeLocation(listing.location, listing.country);

  
  if (!geometry) {
    req.flash("error", "Could not find coordinates for this updated location.");
    return res.redirect(`/listings/${id}/edit`);
  }

  listing.geometry = geometry; 
  listing = await Listing.findByIdAndUpdate(id, updatedData, {
    new: true,
    runValidators: true,
  });
  

  if (typeof req.file !== "undefined") {
    let url = req.file.path;
    let filename = req.file.filename;

    listing.image = { url, filename };
  
    await listing.save();
    
  }
    req.flash("success", "Successfully updated the listing!");
    res.redirect(`/listings/${id}`);
}
  

module.exports.deleteListing = async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log("Deleted listing:", deletedListing);
    req.flash("success", "Listing deleted!");
    res.redirect("/listings");
  }