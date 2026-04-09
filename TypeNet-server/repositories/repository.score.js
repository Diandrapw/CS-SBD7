const User = require("../models/UserModel");
const Score = require("../models/ScoreModel");
const Comment = require("../models/CommentModel");


// 3. Get All Scores
async function getAllScores(req, res) {
    try {
        let result; // simpan hasil di result
        
        // get semua score dan sort berdasarkan UpdatedAt dengan descending order
        // jangan lupa untuk menggunakan populate pada owner dan comment, serta author dari comment
        result = await Score.find().populate("owner").populate({ path:"comments", populate: { path: "author" } }).sort({ updatedAt: -1 });
        // kirimkan response dengan status 200
        res.status(200).json({ success: true, message: "Successfully get all scores", data: result }); 
    } catch (err) {
        // kirimkan response dengan status 400
        res.status(400).json({ success: false, message: err.message });
        console.log(`Error Message: ${err.message}`);
    }
}

// 4. Get Score By ID
async function getScoreById(req, res) {
    try {
        const { scoreId } = req.params;
        
        // get score berdasarkan id di param
        const getById = await Score.findOne({ _id: scoreId});
        // jika score tidak ditemukan throw error
        if (!getById) throw new Error("Score not found"); 
        // kirimkan response dengan status 200
        res.status(200).json({ success: true, message: `Found score with id ${getById._id}`, data: getById }); 
    } catch (error) {
        // kirimkan response dengan status 400
        res.status(400).send(error);
        console.log(error);
    }
}

// 5. Post Score
async function postScore(req, res) {
    try {
        const { owner, value, text } = req.body;

        // cek apakah owner exist (Hint: gunakan exists pada User model)
        const checkOwner = await User.exists({ _id: owner }); 
        // jika owner tidak exist throw error
        if (!checkOwner) throw new Error("Owner not found");
        // buatlah new Score dengan owner, value, dan text
        const newScore = new Score({ owner, value, text });
        // simpan score ke database
        await newScore.save();
        // simpan score id dari score yang telah dipost ke scores milik owner (Hint: gunakan updateOne dan $push)
        await User.updateOne({ _id: owner }, { $push: { scores: newScore._id } });
        // kirimkan response dengan status 200
        res.status(200).json({ success: true, message: "Score successfully posted", data: newScore });
    } catch (err) {
        // kirimkan response dengan status 400
        res.status(400).send(err);
        console.log(`Error Message: ${err.message}`);
    }
}

// 6. Add Comment to Score
async function addCommentToScore(req, res) {
    try {
        const { score, author, text } = req.body;
        
        // cek apakah author (User) dan post (Score) exist, throw error jika tidak
        const checkAuthor = await User.exists({ _id: author }); 
        if (!checkAuthor) throw new Error("Author not found");

        const checkScore = await Score.exists({ _id: score }); 
        if (!checkScore) throw new Error("Score not found");

        // buatlah new Comment dan simpan ke database
        const newComment = new Comment({ score, author, text});
        await newComment.save();
        // simpan comment id ke comments milik post
        await Score.updateOne({ _id: score }, { $push: { comments: newComment._id } }); 
        // kirimkan response dengan status 200
        res.status(200).json({ success: true, message: "Comment successfully posted", data: newComment });
    } catch (err) {
        // kirimkan response dengan status 400
        res.status(400).send(err);
        console.log(`Error Message: ${err.message}`);
    }
}


module.exports = {
    postScore,
    getAllScores,
    getScoreById,
    addCommentToScore,
}