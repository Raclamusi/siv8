//-----------------------------------------------
//
//	This file is part of the Siv3D Engine.
//
//	Copyright (c) 2008-2026 Ryo Suzuki
//	Copyright (c) 2016-2026 OpenSiv3D Project
//
//	Licensed under the MIT License.
//
//-----------------------------------------------

# include <Siv3D/Dialog.hpp>

namespace s3d
{
	namespace Dialog
	{
		////////////////////////////////////////////////////////////////
		//
		//	OpenFile, OpenFiles
		//
		////////////////////////////////////////////////////////////////

		Optional<FilePath> OpenFile(const OpenFileDialogOptions&)
		{
			// TODO
			return none;
		}

		Array<FilePath> OpenFiles(const OpenFileDialogOptions&)
		{
			// TODO
			return{};
		}

		////////////////////////////////////////////////////////////////
		//
		//	SaveFile
		//
		////////////////////////////////////////////////////////////////

		Optional<FilePath> SaveFile(const SaveFileDialogOptions&)
		{
			// TODO
			return none;
		}

		////////////////////////////////////////////////////////////////
		//
		//	SelectFolder
		//
		////////////////////////////////////////////////////////////////

		Optional<FilePath> SelectFolder(const SelectFolderDialogOptions&)
		{
			// TODO
			return none;
		}
	}
}
