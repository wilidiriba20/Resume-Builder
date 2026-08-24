import React from "react";

function Banner() {
	return (
		<div>
			<div className="w-full py-2.5 font-medium text-sm text-red-800 text-center bg-gradient-to-r from-[#f00707] to-[#FDFEFF]">
				<p>
					<span className="px-3 py-1 rounded-lg text-white bg-red-600 mr-2">
						New
					</span>
					AI Feature Added
				</p>
			</div>
		</div>
	);
}

export default Banner;
