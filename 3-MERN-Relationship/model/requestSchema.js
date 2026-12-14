const mongoose=require ("mongoose");

const requestSchema=new mongoosePopulatedDocumentMarker.Schema(
    {
        user:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            required:true,
        },

        loanType:{
            type:String,
            required:[true,"Loan type is required"],
            enum:{
                values:["HOME","PERSONAL","EDUCATION","VEHICLE"],
                message: "Invalid loan type"
            }
        },
        amount:{
            type:Number,
            required:[true,"Amount is required"],
            min:[10000,"Amount must be between 10,000 and 10,000,000"],
            max:[10000000, "Amount must be between 10,000 and 10,000,000"]
        },
        tenureMonths:{
            type:Number,
            required:[true,"Tenure is required"],
            min:[6,"Tenure must be between 6 and 360 months"],
            max:[360,"Tenure must be between 6 and 360 months"],

            validate: {
                validator: Number.isInteger,
                message: "Tenure must be a whole number"
            }
        },
        purpose:{
            type:String,
            required:[true,"Purpose is required"],
            trim:true,
            minlength:[10,"Purpose must be atleast 10 characters"],
            maxlength:[200, "Purpose cannot exceed 200 characters"]

        },

        status:{
            type:String,
            enum:["PENDING","APPROVED","REJECTED","CANCELLED"],
            default: "PENDING"
        },

        reviewedBy:{
            type: mongoose.Schema.Types.ObjectId,
            ref:"User",
            default:null
        },

        remarks:{
            type:String,
            trim:true,
            maxlength:[300,"Remarks cannont exceed 300 characrters"],
            default:""
        },

        reviewedAt:{
            type:Date,
            default:null
        }

    },
    {
        timestamps:true
    }
);