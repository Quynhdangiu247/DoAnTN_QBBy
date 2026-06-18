import mongoose from "mongoose";

const NewsSchema = new mongoose.Schema({
    title:{
        type: String,
        required: true
    },
    summary:{
        type: String,
        required: true
    },
    content:{
        type: String,
        required: true
    },
    thumbnail:{

        url:{ 
            type: String,
            required: true
        },
        publicId:{ 
            type: String,
            required: true
        }

    },
    listImages:[
        {
            url:{ 
                type: String,
            },
            publicId:{ 
                type: String,
            }
        }
    ],
    status:{
        type: Boolean,
        default: true,
    },

    author:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    viewCount:{
        type: Number,
        default: 0
    }

  }, 
  {
    timestamps: true
  }

)
const News = mongoose.model('News', NewsSchema);
export default News;